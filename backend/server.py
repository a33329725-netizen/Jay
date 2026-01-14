from fastapi import FastAPI, APIRouter, HTTPException
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field
from typing import List, Optional
import uuid
from datetime import datetime
from emergentintegrations.llm.chat import LlmChat, UserMessage


ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create the main app without a prefix
app = FastAPI()

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# Get Emergent LLM Key
EMERGENT_LLM_KEY = os.environ.get('EMERGENT_LLM_KEY', '')

# Define Models
class ChatMessage(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    session_id: str
    role: str  # "user" or "assistant"
    content: str
    timestamp: datetime = Field(default_factory=datetime.utcnow)

class ChatRequest(BaseModel):
    message: str
    session_id: Optional[str] = None

class ChatResponse(BaseModel):
    response: str
    session_id: str

class WriteRequest(BaseModel):
    text: str
    mode: str  # "blog", "email", "social", "grammar"
    session_id: Optional[str] = None

class WriteResponse(BaseModel):
    result: str
    mode: str

class DemoRequest(BaseModel):
    email: str
    feature: str
    timestamp: datetime = Field(default_factory=datetime.utcnow)

class PricingTier(BaseModel):
    id: str
    name: str
    price: str
    period: str
    features: List[str]
    highlighted: bool = False

class Testimonial(BaseModel):
    id: str
    name: str
    role: str
    content: str
    rating: int
    avatar_text: str

class CompetitorComparison(BaseModel):
    feature: str
    us: bool
    competitor1: bool
    competitor2: bool


# Helper function for AI chat
async def get_ai_response(message: str, system_message: str, session_id: str) -> str:
    try:
        chat = LlmChat(
            api_key=EMERGENT_LLM_KEY,
            session_id=session_id,
            system_message=system_message
        ).with_model("openai", "gpt-4")
        
        user_message = UserMessage(text=message)
        response = await chat.send_message(user_message)
        return response
    except Exception as e:
        logger.error(f"AI Error: {str(e)}")
        raise HTTPException(status_code=500, detail=f"AI service error: {str(e)}")


# Routes
@api_router.get("/")
async def root():
    return {"message": "AI Writing Assistant API"}


@api_router.post("/chat", response_model=ChatResponse)
async def chat_endpoint(request: ChatRequest):
    """Handle chatbot conversations"""
    session_id = request.session_id or str(uuid.uuid4())
    
    # Save user message
    user_msg = ChatMessage(
        session_id=session_id,
        role="user",
        content=request.message
    )
    await db.chat_messages.insert_one(user_msg.dict())
    
    # Get chat history for context
    history = await db.chat_messages.find(
        {"session_id": session_id}
    ).sort("timestamp", 1).limit(10).to_list(10)
    
    # Create system message
    system_message = """You are a helpful AI assistant for an AI Writing Assistant SaaS product. 
    Answer questions about features, pricing, and help users understand how the product works.
    Be friendly, concise, and professional. If asked about pricing:
    - Free: $0/month - 5,000 words/month
    - Pro: $19/month - 50,000 words/month
    - Enterprise: $99/month - Unlimited words
    """
    
    # Get AI response
    ai_response = await get_ai_response(request.message, system_message, session_id)
    
    # Save assistant message
    assistant_msg = ChatMessage(
        session_id=session_id,
        role="assistant",
        content=ai_response
    )
    await db.chat_messages.insert_one(assistant_msg.dict())
    
    return ChatResponse(response=ai_response, session_id=session_id)


@api_router.post("/write", response_model=WriteResponse)
async def write_endpoint(request: WriteRequest):
    """Handle AI writing generation"""
    session_id = request.session_id or str(uuid.uuid4())
    
    # Define system messages for different modes
    mode_prompts = {
        "blog": "You are an expert blog writer. Transform the given text into an engaging, well-structured blog post with a catchy introduction, informative body, and strong conclusion. Use headers, short paragraphs, and maintain a conversational tone.",
        "email": "You are a professional email writer. Transform the given text into a clear, professional email with proper greeting, body, and closing. Be concise and action-oriented.",
        "social": "You are a social media expert. Transform the given text into an engaging social media post. Make it catchy, use emojis appropriately, and include relevant hashtags. Keep it concise and shareable.",
        "grammar": "You are a grammar and writing expert. Fix all grammar, spelling, and punctuation errors in the text. Improve clarity and readability while preserving the original meaning and tone. Return only the corrected text without explanations."
    }
    
    system_message = mode_prompts.get(request.mode, mode_prompts["grammar"])
    
    # Get AI response
    result = await get_ai_response(request.text, system_message, session_id)
    
    # Save demo request
    demo_data = {
        "session_id": session_id,
        "mode": request.mode,
        "input_text": request.text,
        "output_text": result,
        "timestamp": datetime.utcnow()
    }
    await db.demo_requests.insert_one(demo_data)
    
    return WriteResponse(result=result, mode=request.mode)


@api_router.get("/pricing", response_model=List[PricingTier])
async def get_pricing():
    """Get pricing tiers"""
    pricing = [
        PricingTier(
            id="free",
            name="Free",
            price="$0",
            period="month",
            features=[
                "5,000 words per month",
                "Basic grammar correction",
                "Email & social media modes",
                "Web access"
            ],
            highlighted=False
        ),
        PricingTier(
            id="pro",
            name="Pro",
            price="$19",
            period="month",
            features=[
                "50,000 words per month",
                "All writing modes",
                "Advanced AI models",
                "Priority support",
                "Export to multiple formats",
                "Chrome extension"
            ],
            highlighted=True
        ),
        PricingTier(
            id="enterprise",
            name="Enterprise",
            price="$99",
            period="month",
            features=[
                "Unlimited words",
                "Custom AI training",
                "Team collaboration",
                "API access",
                "Dedicated account manager",
                "Custom integrations",
                "SLA guarantee"
            ],
            highlighted=False
        )
    ]
    return pricing


@api_router.get("/testimonials", response_model=List[Testimonial])
async def get_testimonials():
    """Get testimonials"""
    testimonials = [
        Testimonial(
            id="1",
            name="Sarah Johnson",
            role="Content Manager at TechCorp",
            content="This AI writing assistant has transformed how we create content. What used to take hours now takes minutes!",
            rating=5,
            avatar_text="SJ"
        ),
        Testimonial(
            id="2",
            name="Michael Chen",
            role="Freelance Writer",
            content="As a freelancer, this tool is a game-changer. It helps me write faster and better, allowing me to take on more clients.",
            rating=5,
            avatar_text="MC"
        ),
        Testimonial(
            id="3",
            name="Emily Rodriguez",
            role="Marketing Director",
            content="The social media mode is incredible! Our engagement has increased by 200% since we started using it.",
            rating=5,
            avatar_text="ER"
        ),
        Testimonial(
            id="4",
            name="David Kim",
            role="Startup Founder",
            content="Best investment for our startup. It's like having a professional writer on the team 24/7.",
            rating=5,
            avatar_text="DK"
        )
    ]
    return testimonials


@api_router.get("/comparison", response_model=List[CompetitorComparison])
async def get_comparison():
    """Get competitor comparison"""
    comparison = [
        CompetitorComparison(feature="AI-Powered Writing", us=True, competitor1=True, competitor2=True),
        CompetitorComparison(feature="Multiple Writing Modes", us=True, competitor1=True, competitor2=False),
        CompetitorComparison(feature="Real-time Grammar Check", us=True, competitor1=False, competitor2=True),
        CompetitorComparison(feature="Blog Post Generation", us=True, competitor1=True, competitor2=False),
        CompetitorComparison(feature="Social Media Optimization", us=True, competitor1=False, competitor2=False),
        CompetitorComparison(feature="Email Templates", us=True, competitor1=True, competitor2=True),
        CompetitorComparison(feature="Chrome Extension", us=True, competitor1=False, competitor2=True),
        CompetitorComparison(feature="API Access", us=True, competitor1=False, competitor2=False),
        CompetitorComparison(feature="Team Collaboration", us=True, competitor1=False, competitor2=False),
        CompetitorComparison(feature="Custom AI Training", us=True, competitor1=False, competitor2=False)
    ]
    return comparison


@api_router.post("/demo-request")
async def save_demo_request(request: DemoRequest):
    """Save demo request"""
    await db.demo_requests.insert_one(request.dict())
    return {"message": "Demo request saved successfully"}


# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
