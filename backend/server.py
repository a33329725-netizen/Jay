from fastapi import FastAPI, APIRouter, HTTPException, Request, Response, UploadFile, File, BackgroundTasks
from fastapi.responses import JSONResponse
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field
from typing import List, Optional
import uuid
from datetime import datetime, timezone, timedelta
import httpx
import base64
import aiofiles
import asyncio

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ.get('MONGO_URL')
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ.get('DB_NAME', 'test_database')]

# Create the main app
app = FastAPI(title="AI Generator Platform")

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# Configure logging
logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(name)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)

# ==================== MODELS ====================
class UserBase(BaseModel):
    user_id: str
    email: str
    name: str
    picture: Optional[str] = None
    credits: int = 100
    plan: str = "free"
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class SessionData(BaseModel):
    user_id: str
    session_token: str
    expires_at: datetime
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class ImageGenerationRequest(BaseModel):
    prompt: str
    style: str = "realistic"
    aspect_ratio: str = "1:1"

class VideoGenerationRequest(BaseModel):
    prompt: str
    duration: int = 4
    size: str = "1280x720"
    model: str = "sora-2"

class GenerationRecord(BaseModel):
    generation_id: str = Field(default_factory=lambda: f"gen_{uuid.uuid4().hex[:12]}")
    user_id: str
    type: str  # "image" or "video"
    prompt: str
    style: Optional[str] = None
    result_url: Optional[str] = None
    result_base64: Optional[str] = None
    status: str = "pending"  # pending, processing, completed, failed
    credits_used: int = 0
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class CreditPurchaseRequest(BaseModel):
    amount: int
    credits: int

class PromptTemplate(BaseModel):
    template_id: str = Field(default_factory=lambda: f"tpl_{uuid.uuid4().hex[:8]}")
    name: str
    prompt: str
    category: str
    style: str

# ==================== AUTH HELPERS ====================
async def get_current_user(request: Request) -> dict:
    """Extract and validate user from session token"""
    session_token = request.cookies.get("session_token")
    if not session_token:
        auth_header = request.headers.get("Authorization")
        if auth_header and auth_header.startswith("Bearer "):
            session_token = auth_header[7:]
    
    if not session_token:
        raise HTTPException(status_code=401, detail="Not authenticated")
    
    session_doc = await db.user_sessions.find_one({"session_token": session_token}, {"_id": 0})
    if not session_doc:
        raise HTTPException(status_code=401, detail="Invalid session")
    
    expires_at = session_doc.get("expires_at")
    if isinstance(expires_at, str):
        expires_at = datetime.fromisoformat(expires_at)
    if expires_at.tzinfo is None:
        expires_at = expires_at.replace(tzinfo=timezone.utc)
    if expires_at < datetime.now(timezone.utc):
        raise HTTPException(status_code=401, detail="Session expired")
    
    user_doc = await db.users.find_one({"user_id": session_doc["user_id"]}, {"_id": 0})
    if not user_doc:
        raise HTTPException(status_code=401, detail="User not found")
    
    return user_doc

async def get_optional_user(request: Request) -> Optional[dict]:
    """Try to get user, return None if not authenticated"""
    try:
        return await get_current_user(request)
    except HTTPException:
        return None

# ==================== AUTH ROUTES ====================
@api_router.post("/auth/session")
async def create_session(request: Request, response: Response):
    """Exchange session_id for session_token"""
    body = await request.json()
    session_id = body.get("session_id")
    
    if not session_id:
        raise HTTPException(status_code=400, detail="session_id required")
    
    # Call Emergent Auth API
    async with httpx.AsyncClient() as client_http:
        auth_response = await client_http.get(
            "https://demobackend.emergentagent.com/auth/v1/env/oauth/session-data",
            headers={"X-Session-ID": session_id}
        )
        
        if auth_response.status_code != 200:
            raise HTTPException(status_code=401, detail="Invalid session_id")
        
        auth_data = auth_response.json()
    
    user_id = f"user_{uuid.uuid4().hex[:12]}"
    session_token = auth_data.get("session_token", f"sess_{uuid.uuid4().hex}")
    email = auth_data.get("email")
    name = auth_data.get("name")
    picture = auth_data.get("picture")
    
    # Check if user exists
    existing_user = await db.users.find_one({"email": email}, {"_id": 0})
    if existing_user:
        user_id = existing_user["user_id"]
        # Update user info
        await db.users.update_one(
            {"email": email},
            {"$set": {"name": name, "picture": picture}}
        )
    else:
        # Create new user with 100 free credits
        new_user = {
            "user_id": user_id,
            "email": email,
            "name": name,
            "picture": picture,
            "credits": 100,
            "plan": "free",
            "created_at": datetime.now(timezone.utc).isoformat()
        }
        await db.users.insert_one(new_user)
    
    # Create session
    session_doc = {
        "user_id": user_id,
        "session_token": session_token,
        "expires_at": (datetime.now(timezone.utc) + timedelta(days=7)).isoformat(),
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    await db.user_sessions.insert_one(session_doc)
    
    # Set cookie
    response.set_cookie(
        key="session_token",
        value=session_token,
        httponly=True,
        secure=True,
        samesite="none",
        path="/",
        max_age=7 * 24 * 60 * 60
    )
    
    user_doc = await db.users.find_one({"user_id": user_id}, {"_id": 0})
    return user_doc

@api_router.get("/auth/me")
async def get_me(request: Request):
    """Get current user info"""
    user = await get_current_user(request)
    return user

@api_router.post("/auth/logout")
async def logout(request: Request, response: Response):
    """Logout user"""
    session_token = request.cookies.get("session_token")
    if session_token:
        await db.user_sessions.delete_one({"session_token": session_token})
    
    response.delete_cookie(key="session_token", path="/", samesite="none", secure=True)
    return {"message": "Logged out"}

# ==================== IMAGE GENERATION ====================
@api_router.post("/generate/image")
async def generate_image(req: ImageGenerationRequest, request: Request, background_tasks: BackgroundTasks):
    """Generate an image using OpenAI GPT Image 1.5"""
    user = await get_current_user(request)
    
    # Check credits
    credits_needed = 10 if user.get("plan") == "free" else 5
    if user.get("credits", 0) < credits_needed:
        raise HTTPException(status_code=402, detail="Insufficient credits")
    
    # Style enhancement
    style_prompts = {
        "realistic": "photorealistic, highly detailed, 8k resolution",
        "3d": "3D rendered, volumetric lighting, octane render",
        "anime": "anime style, vibrant colors, detailed anime art",
        "cartoon": "cartoon style, bold outlines, vibrant colors",
        "cinematic": "cinematic, dramatic lighting, movie poster quality",
        "pixar": "Pixar 3D animation style, smooth, family-friendly",
        "cyberpunk": "cyberpunk aesthetic, neon lights, futuristic city",
        "fantasy": "fantasy art, magical, ethereal lighting",
        "ultrahd": "ultra HD, 4K, maximum detail, professional photography"
    }
    
    enhanced_prompt = f"{req.prompt}, {style_prompts.get(req.style, '')}"
    
    # Create generation record
    generation = {
        "generation_id": f"gen_{uuid.uuid4().hex[:12]}",
        "user_id": user["user_id"],
        "type": "image",
        "prompt": req.prompt,
        "style": req.style,
        "status": "processing",
        "credits_used": credits_needed,
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    await db.generations.insert_one(generation)
    
    # Deduct credits
    await db.users.update_one(
        {"user_id": user["user_id"]},
        {"$inc": {"credits": -credits_needed}}
    )
    
    try:
        from emergentintegrations.llm.openai.image_generation import OpenAIImageGeneration
        
        api_key = os.environ.get('EMERGENT_LLM_KEY')
        if not api_key:
            raise HTTPException(status_code=500, detail="API key not configured")
        
        image_gen = OpenAIImageGeneration(api_key=api_key)
        images = await image_gen.generate_images(
            prompt=enhanced_prompt,
            model="gpt-image-1",
            number_of_images=1
        )
        
        if images and len(images) > 0:
            image_base64 = base64.b64encode(images[0]).decode('utf-8')
            
            # Update generation record
            await db.generations.update_one(
                {"generation_id": generation["generation_id"]},
                {"$set": {"status": "completed", "result_base64": image_base64}}
            )
            
            return {
                "generation_id": generation["generation_id"],
                "status": "completed",
                "image_base64": image_base64,
                "credits_used": credits_needed
            }
        else:
            raise HTTPException(status_code=500, detail="No image was generated")
            
    except Exception as e:
        logger.error(f"Image generation error: {str(e)}")
        await db.generations.update_one(
            {"generation_id": generation["generation_id"]},
            {"$set": {"status": "failed", "error": str(e)}}
        )
        # Refund credits on failure
        await db.users.update_one(
            {"user_id": user["user_id"]},
            {"$inc": {"credits": credits_needed}}
        )
        raise HTTPException(status_code=500, detail=f"Generation failed: {str(e)}")

# ==================== VIDEO GENERATION ====================
@api_router.post("/generate/video")
async def generate_video(req: VideoGenerationRequest, request: Request):
    """Generate a video using Sora 2"""
    user = await get_current_user(request)
    
    # Check credits - videos cost more
    credits_map = {4: 30, 8: 50, 12: 80}
    credits_needed = credits_map.get(req.duration, 30)
    if user.get("plan") == "pro":
        credits_needed = int(credits_needed * 0.5)
    
    if user.get("credits", 0) < credits_needed:
        raise HTTPException(status_code=402, detail="Insufficient credits")
    
    # Create generation record
    generation = {
        "generation_id": f"gen_{uuid.uuid4().hex[:12]}",
        "user_id": user["user_id"],
        "type": "video",
        "prompt": req.prompt,
        "duration": req.duration,
        "size": req.size,
        "status": "processing",
        "credits_used": credits_needed,
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    await db.generations.insert_one(generation)
    
    # Deduct credits
    await db.users.update_one(
        {"user_id": user["user_id"]},
        {"$inc": {"credits": -credits_needed}}
    )
    
    try:
        from emergentintegrations.llm.openai.video_generation import OpenAIVideoGeneration
        
        api_key = os.environ.get('EMERGENT_LLM_KEY')
        if not api_key:
            raise HTTPException(status_code=500, detail="API key not configured")
        
        video_gen = OpenAIVideoGeneration(api_key=api_key)
        
        video_bytes = video_gen.text_to_video(
            prompt=req.prompt,
            model=req.model,
            size=req.size,
            duration=req.duration,
            max_wait_time=600
        )
        
        if video_bytes:
            video_base64 = base64.b64encode(video_bytes).decode('utf-8')
            
            # Update generation record
            await db.generations.update_one(
                {"generation_id": generation["generation_id"]},
                {"$set": {"status": "completed", "result_base64": video_base64}}
            )
            
            return {
                "generation_id": generation["generation_id"],
                "status": "completed",
                "video_base64": video_base64,
                "credits_used": credits_needed
            }
        else:
            raise HTTPException(status_code=500, detail="No video was generated")
            
    except Exception as e:
        logger.error(f"Video generation error: {str(e)}")
        await db.generations.update_one(
            {"generation_id": generation["generation_id"]},
            {"$set": {"status": "failed", "error": str(e)}}
        )
        # Refund credits on failure
        await db.users.update_one(
            {"user_id": user["user_id"]},
            {"$inc": {"credits": credits_needed}}
        )
        raise HTTPException(status_code=500, detail=f"Generation failed: {str(e)}")

# ==================== GENERATIONS/GALLERY ====================
@api_router.get("/generations")
async def get_generations(request: Request, type: Optional[str] = None, limit: int = 50):
    """Get user's generation history"""
    user = await get_current_user(request)
    
    query = {"user_id": user["user_id"]}
    if type:
        query["type"] = type
    
    generations = await db.generations.find(
        query, {"_id": 0}
    ).sort("created_at", -1).limit(limit).to_list(limit)
    
    return generations

@api_router.get("/generations/{generation_id}")
async def get_generation(generation_id: str, request: Request):
    """Get a specific generation"""
    user = await get_current_user(request)
    
    generation = await db.generations.find_one(
        {"generation_id": generation_id, "user_id": user["user_id"]},
        {"_id": 0}
    )
    
    if not generation:
        raise HTTPException(status_code=404, detail="Generation not found")
    
    return generation

@api_router.delete("/generations/{generation_id}")
async def delete_generation(generation_id: str, request: Request):
    """Delete a generation"""
    user = await get_current_user(request)
    
    result = await db.generations.delete_one({
        "generation_id": generation_id,
        "user_id": user["user_id"]
    })
    
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Generation not found")
    
    return {"message": "Deleted"}

# ==================== CREDITS & PAYMENTS ====================
@api_router.get("/credits")
async def get_credits(request: Request):
    """Get user's credit balance"""
    user = await get_current_user(request)
    return {"credits": user.get("credits", 0), "plan": user.get("plan", "free")}

@api_router.post("/credits/purchase")
async def purchase_credits(req: CreditPurchaseRequest, request: Request):
    """Create Razorpay order for credit purchase"""
    user = await get_current_user(request)
    
    import razorpay
    
    razorpay_key_id = os.environ.get('RAZORPAY_KEY_ID')
    razorpay_key_secret = os.environ.get('RAZORPAY_KEY_SECRET')
    
    if not razorpay_key_id or not razorpay_key_secret:
        raise HTTPException(status_code=500, detail="Payment system not configured")
    
    rp_client = razorpay.Client(auth=(razorpay_key_id, razorpay_key_secret))
    
    # Create order (amount in paise)
    order_data = {
        "amount": req.amount * 100,
        "currency": "INR",
        "receipt": f"order_{uuid.uuid4().hex[:12]}",
        "notes": {
            "user_id": user["user_id"],
            "credits": req.credits
        }
    }
    
    order = rp_client.order.create(data=order_data)
    
    # Store order
    await db.orders.insert_one({
        "order_id": order["id"],
        "user_id": user["user_id"],
        "amount": req.amount,
        "credits": req.credits,
        "status": "created",
        "created_at": datetime.now(timezone.utc).isoformat()
    })
    
    return {
        "order_id": order["id"],
        "amount": req.amount,
        "currency": "INR",
        "key_id": razorpay_key_id
    }

@api_router.post("/credits/verify")
async def verify_payment(request: Request):
    """Verify Razorpay payment and add credits"""
    body = await request.json()
    user = await get_current_user(request)
    
    import razorpay
    
    razorpay_key_id = os.environ.get('RAZORPAY_KEY_ID')
    razorpay_key_secret = os.environ.get('RAZORPAY_KEY_SECRET')
    
    rp_client = razorpay.Client(auth=(razorpay_key_id, razorpay_key_secret))
    
    try:
        rp_client.utility.verify_payment_signature({
            'razorpay_order_id': body['razorpay_order_id'],
            'razorpay_payment_id': body['razorpay_payment_id'],
            'razorpay_signature': body['razorpay_signature']
        })
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid payment signature")
    
    # Get order and add credits
    order = await db.orders.find_one({"order_id": body['razorpay_order_id']}, {"_id": 0})
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
    
    # Add credits
    await db.users.update_one(
        {"user_id": user["user_id"]},
        {"$inc": {"credits": order["credits"]}}
    )
    
    # Update order status
    await db.orders.update_one(
        {"order_id": body['razorpay_order_id']},
        {"$set": {"status": "completed", "payment_id": body['razorpay_payment_id']}}
    )
    
    updated_user = await db.users.find_one({"user_id": user["user_id"]}, {"_id": 0})
    return {"message": "Payment successful", "credits": updated_user.get("credits", 0)}

# ==================== PROMPT TEMPLATES ====================
@api_router.get("/templates")
async def get_templates(category: Optional[str] = None):
    """Get prompt templates"""
    query = {}
    if category:
        query["category"] = category
    
    templates = await db.templates.find(query, {"_id": 0}).to_list(100)
    
    # If no templates, return defaults
    if not templates:
        templates = [
            {"template_id": "tpl_1", "name": "Cyberpunk City", "prompt": "A futuristic cyberpunk city at night with neon signs and flying cars", "category": "cityscapes", "style": "cyberpunk"},
            {"template_id": "tpl_2", "name": "Fantasy Dragon", "prompt": "A majestic dragon flying over a medieval castle at sunset", "category": "fantasy", "style": "fantasy"},
            {"template_id": "tpl_3", "name": "Anime Portrait", "prompt": "Beautiful anime character with flowing hair in a cherry blossom garden", "category": "characters", "style": "anime"},
            {"template_id": "tpl_4", "name": "Product Photo", "prompt": "Professional product photography with soft studio lighting", "category": "commercial", "style": "realistic"},
            {"template_id": "tpl_5", "name": "Space Scene", "prompt": "Astronaut floating in space with Earth in the background", "category": "scifi", "style": "cinematic"},
            {"template_id": "tpl_6", "name": "Cute Animal", "prompt": "Adorable fluffy kitten with big eyes in Pixar 3D style", "category": "animals", "style": "pixar"},
        ]
    
    return templates

# ==================== PRICING PLANS ====================
@api_router.get("/plans")
async def get_plans():
    """Get subscription plans"""
    return [
        {
            "id": "free",
            "name": "Free",
            "price": 0,
            "credits_per_month": 100,
            "features": [
                "100 credits/month",
                "Image generation",
                "Basic styles",
                "Watermark on outputs"
            ]
        },
        {
            "id": "pro",
            "name": "Pro",
            "price": 999,
            "credits_per_month": 1000,
            "features": [
                "1000 credits/month",
                "Image + Video generation",
                "All styles",
                "No watermark",
                "Priority queue",
                "Higher resolution"
            ]
        },
        {
            "id": "enterprise",
            "name": "Enterprise",
            "price": 4999,
            "credits_per_month": 10000,
            "features": [
                "10,000 credits/month",
                "Everything in Pro",
                "API access",
                "Custom models",
                "Dedicated support",
                "Team collaboration"
            ]
        }
    ]

# ==================== PUBLIC GALLERY ====================
@api_router.get("/gallery/public")
async def get_public_gallery(limit: int = 20):
    """Get recent public generations for showcase"""
    generations = await db.generations.find(
        {"status": "completed"},
        {"_id": 0, "result_base64": 0}
    ).sort("created_at", -1).limit(limit).to_list(limit)
    
    return generations

# ==================== HEALTH CHECK ====================
@api_router.get("/")
async def root():
    return {"message": "AI Generator Platform API", "status": "running"}

@api_router.get("/health")
async def health():
    return {"status": "healthy"}

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
