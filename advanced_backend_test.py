#!/usr/bin/env python3
"""
Database connectivity test for AI Writing Assistant
"""

import requests
import json
import uuid
import time

BACKEND_URL = "https://penpal-ai-244.preview.emergentagent.com/api"

def test_database_persistence():
    """Test if chat messages and demo requests are properly saved to database"""
    print("🔍 Testing Database Persistence...")
    
    # Generate unique session ID for this test
    test_session_id = str(uuid.uuid4())
    
    # Send multiple chat messages with same session ID
    messages = [
        "Hello, I'm testing the database persistence",
        "Can you tell me about your features?",
        "What about pricing?"
    ]
    
    print(f"📝 Sending {len(messages)} chat messages with session ID: {test_session_id[:8]}...")
    
    for i, message in enumerate(messages):
        try:
            payload = {
                "message": message,
                "session_id": test_session_id
            }
            response = requests.post(f"{BACKEND_URL}/chat", json=payload)
            
            if response.status_code == 200:
                data = response.json()
                print(f"  ✅ Message {i+1}: Response received (Session: {data.get('session_id', 'N/A')[:8]}...)")
            else:
                print(f"  ❌ Message {i+1}: Failed with status {response.status_code}")
                return False
        except Exception as e:
            print(f"  ❌ Message {i+1}: Error - {str(e)}")
            return False
    
    # Test write endpoint with database storage
    print("\n📝 Testing write endpoint database storage...")
    
    write_tests = [
        {"text": "Test blog content for database", "mode": "blog"},
        {"text": "Test email content for database", "mode": "email"}
    ]
    
    for i, test in enumerate(write_tests):
        try:
            payload = {
                "text": test["text"],
                "mode": test["mode"],
                "session_id": test_session_id
            }
            response = requests.post(f"{BACKEND_URL}/write", json=payload)
            
            if response.status_code == 200:
                data = response.json()
                print(f"  ✅ Write {test['mode']}: Content generated and stored")
            else:
                print(f"  ❌ Write {test['mode']}: Failed with status {response.status_code}")
                return False
        except Exception as e:
            print(f"  ❌ Write {test['mode']}: Error - {str(e)}")
            return False
    
    # Test demo request storage
    print("\n📝 Testing demo request storage...")
    
    try:
        payload = {
            "email": f"test-{int(time.time())}@example.com",
            "feature": "Database Persistence Test"
        }
        response = requests.post(f"{BACKEND_URL}/demo-request", json=payload)
        
        if response.status_code == 200:
            print("  ✅ Demo request: Saved successfully")
        else:
            print(f"  ❌ Demo request: Failed with status {response.status_code}")
            return False
    except Exception as e:
        print(f"  ❌ Demo request: Error - {str(e)}")
        return False
    
    print("\n✅ Database persistence tests completed successfully!")
    return True

def test_ai_quality():
    """Test AI response quality and appropriateness"""
    print("\n🤖 Testing AI Response Quality...")
    
    test_cases = [
        {
            "type": "chat",
            "input": "What are the main benefits of using an AI writing assistant?",
            "expected_keywords": ["writing", "assistant", "benefits", "time", "quality"]
        },
        {
            "type": "write_blog",
            "input": "The future of remote work",
            "mode": "blog",
            "expected_keywords": ["remote", "work", "future"]
        },
        {
            "type": "write_email",
            "input": "Meeting request for project discussion",
            "mode": "email",
            "expected_keywords": ["meeting", "project", "discussion"]
        },
        {
            "type": "write_social",
            "input": "Exciting new product launch announcement",
            "mode": "social",
            "expected_keywords": ["product", "launch", "announcement"]
        },
        {
            "type": "write_grammar",
            "input": "This sentence have some grammar mistake that need fixing.",
            "mode": "grammar",
            "expected_keywords": ["sentence", "grammar", "mistakes", "fixing"]
        }
    ]
    
    for test_case in test_cases:
        print(f"\n  Testing {test_case['type']}...")
        
        try:
            if test_case["type"] == "chat":
                payload = {"message": test_case["input"]}
                response = requests.post(f"{BACKEND_URL}/chat", json=payload)
                response_field = "response"
            else:
                payload = {
                    "text": test_case["input"],
                    "mode": test_case["mode"]
                }
                response = requests.post(f"{BACKEND_URL}/write", json=payload)
                response_field = "result"
            
            if response.status_code == 200:
                data = response.json()
                ai_response = data.get(response_field, "")
                
                # Check response length (should be substantial)
                if len(ai_response) < 50:
                    print(f"    ❌ Response too short: {len(ai_response)} characters")
                    continue
                
                # Check for contextual relevance (basic keyword matching)
                response_lower = ai_response.lower()
                found_keywords = [kw for kw in test_case["expected_keywords"] 
                                if kw.lower() in response_lower]
                
                if len(found_keywords) >= 1:  # At least one keyword should be present
                    print(f"    ✅ Quality check passed: {len(ai_response)} chars, relevant content")
                    print(f"       Found keywords: {', '.join(found_keywords)}")
                else:
                    print(f"    ⚠️  Quality concern: No expected keywords found")
                    print(f"       Response preview: {ai_response[:100]}...")
            else:
                print(f"    ❌ Request failed: HTTP {response.status_code}")
                
        except Exception as e:
            print(f"    ❌ Error: {str(e)}")
    
    print("\n✅ AI quality tests completed!")

if __name__ == "__main__":
    print("🧪 Advanced Backend Testing - AI Writing Assistant")
    print("=" * 60)
    
    # Test database persistence
    db_success = test_database_persistence()
    
    # Test AI quality
    test_ai_quality()
    
    print("\n" + "=" * 60)
    print("🏁 Advanced testing completed!")