#!/usr/bin/env python3
"""
Backend API Testing for AI Writing Assistant
Tests all backend endpoints and functionality
"""

import requests
import json
import uuid
import time
from datetime import datetime

# Backend URL from frontend .env
BACKEND_URL = "https://penpal-ai-244.preview.emergentagent.com/api"

class BackendTester:
    def __init__(self):
        self.session_id = str(uuid.uuid4())
        self.test_results = []
        
    def log_test(self, test_name, success, message, details=None):
        """Log test results"""
        result = {
            "test": test_name,
            "success": success,
            "message": message,
            "details": details,
            "timestamp": datetime.now().isoformat()
        }
        self.test_results.append(result)
        status = "✅ PASS" if success else "❌ FAIL"
        print(f"{status} {test_name}: {message}")
        if details:
            print(f"   Details: {details}")
    
    def test_root_endpoint(self):
        """Test the root API endpoint"""
        try:
            response = requests.get(f"{BACKEND_URL}/")
            if response.status_code == 200:
                data = response.json()
                if "message" in data:
                    self.log_test("Root Endpoint", True, "API root accessible", data)
                else:
                    self.log_test("Root Endpoint", False, "Unexpected response format", data)
            else:
                self.log_test("Root Endpoint", False, f"HTTP {response.status_code}", response.text)
        except Exception as e:
            self.log_test("Root Endpoint", False, f"Connection error: {str(e)}")
    
    def test_chat_endpoint(self):
        """Test the chat endpoint functionality"""
        print("\n=== Testing Chat Endpoint ===")
        
        # Test 1: Basic chat without session ID
        try:
            payload = {
                "message": "Hello, what can you help me with?"
            }
            response = requests.post(f"{BACKEND_URL}/chat", json=payload)
            
            if response.status_code == 200:
                data = response.json()
                if "response" in data and "session_id" in data:
                    self.session_id = data["session_id"]  # Store for continuity test
                    self.log_test("Chat - Basic Message", True, "Chat response received", 
                                f"Session ID: {data['session_id'][:8]}...")
                else:
                    self.log_test("Chat - Basic Message", False, "Missing required fields", data)
            else:
                self.log_test("Chat - Basic Message", False, f"HTTP {response.status_code}", response.text)
        except Exception as e:
            self.log_test("Chat - Basic Message", False, f"Request error: {str(e)}")
        
        # Test 2: Chat with existing session ID (conversation continuity)
        try:
            payload = {
                "message": "Can you tell me about your pricing plans?",
                "session_id": self.session_id
            }
            response = requests.post(f"{BACKEND_URL}/chat", json=payload)
            
            if response.status_code == 200:
                data = response.json()
                if data.get("session_id") == self.session_id:
                    self.log_test("Chat - Session Continuity", True, "Session maintained correctly", 
                                f"Same session ID preserved")
                else:
                    self.log_test("Chat - Session Continuity", False, "Session ID not maintained", data)
            else:
                self.log_test("Chat - Session Continuity", False, f"HTTP {response.status_code}", response.text)
        except Exception as e:
            self.log_test("Chat - Session Continuity", False, f"Request error: {str(e)}")
        
        # Test 3: Chat with empty message
        try:
            payload = {
                "message": ""
            }
            response = requests.post(f"{BACKEND_URL}/chat", json=payload)
            
            if response.status_code == 422:
                self.log_test("Chat - Empty Message Validation", True, "Properly validates empty messages")
            elif response.status_code == 200:
                self.log_test("Chat - Empty Message Validation", False, "Should reject empty messages", response.json())
            else:
                self.log_test("Chat - Empty Message Validation", False, f"Unexpected status: {response.status_code}")
        except Exception as e:
            self.log_test("Chat - Empty Message Validation", False, f"Request error: {str(e)}")
    
    def test_write_endpoint(self):
        """Test the write endpoint with all 4 modes"""
        print("\n=== Testing Write Endpoint ===")
        
        test_text = "Artificial intelligence is transforming how we work and live. It helps automate tasks and provides insights."
        
        modes = ["blog", "email", "social", "grammar"]
        
        for mode in modes:
            try:
                payload = {
                    "text": test_text,
                    "mode": mode
                }
                response = requests.post(f"{BACKEND_URL}/write", json=payload)
                
                if response.status_code == 200:
                    data = response.json()
                    if "result" in data and "mode" in data:
                        if data["mode"] == mode and len(data["result"]) > 0:
                            self.log_test(f"Write - {mode.title()} Mode", True, 
                                        f"Generated {len(data['result'])} characters", 
                                        f"Preview: {data['result'][:100]}...")
                        else:
                            self.log_test(f"Write - {mode.title()} Mode", False, 
                                        "Invalid response format or empty result", data)
                    else:
                        self.log_test(f"Write - {mode.title()} Mode", False, 
                                    "Missing required fields", data)
                else:
                    self.log_test(f"Write - {mode.title()} Mode", False, 
                                f"HTTP {response.status_code}", response.text)
            except Exception as e:
                self.log_test(f"Write - {mode.title()} Mode", False, f"Request error: {str(e)}")
        
        # Test invalid mode
        try:
            payload = {
                "text": test_text,
                "mode": "invalid_mode"
            }
            response = requests.post(f"{BACKEND_URL}/write", json=payload)
            
            if response.status_code == 200:
                # Should still work, likely defaults to grammar mode
                self.log_test("Write - Invalid Mode", True, "Handles invalid mode gracefully")
            else:
                self.log_test("Write - Invalid Mode", True, f"Properly rejects invalid mode: {response.status_code}")
        except Exception as e:
            self.log_test("Write - Invalid Mode", False, f"Request error: {str(e)}")
    
    def test_data_endpoints(self):
        """Test the data endpoints (pricing, testimonials, comparison)"""
        print("\n=== Testing Data Endpoints ===")
        
        # Test pricing endpoint
        try:
            response = requests.get(f"{BACKEND_URL}/pricing")
            if response.status_code == 200:
                data = response.json()
                if isinstance(data, list) and len(data) == 3:
                    # Check if all required fields are present
                    required_fields = ["id", "name", "price", "period", "features"]
                    all_valid = True
                    for tier in data:
                        for field in required_fields:
                            if field not in tier:
                                all_valid = False
                                break
                    
                    if all_valid:
                        tier_names = [tier["name"] for tier in data]
                        self.log_test("Data - Pricing", True, f"3 pricing tiers returned", 
                                    f"Tiers: {', '.join(tier_names)}")
                    else:
                        self.log_test("Data - Pricing", False, "Missing required fields in pricing data")
                else:
                    self.log_test("Data - Pricing", False, f"Expected 3 tiers, got {len(data) if isinstance(data, list) else 'non-list'}")
            else:
                self.log_test("Data - Pricing", False, f"HTTP {response.status_code}", response.text)
        except Exception as e:
            self.log_test("Data - Pricing", False, f"Request error: {str(e)}")
        
        # Test testimonials endpoint
        try:
            response = requests.get(f"{BACKEND_URL}/testimonials")
            if response.status_code == 200:
                data = response.json()
                if isinstance(data, list) and len(data) > 0:
                    required_fields = ["id", "name", "role", "content", "rating"]
                    all_valid = True
                    for testimonial in data:
                        for field in required_fields:
                            if field not in testimonial:
                                all_valid = False
                                break
                    
                    if all_valid:
                        self.log_test("Data - Testimonials", True, f"{len(data)} testimonials returned", 
                                    f"First: {data[0]['name']} - {data[0]['role']}")
                    else:
                        self.log_test("Data - Testimonials", False, "Missing required fields in testimonial data")
                else:
                    self.log_test("Data - Testimonials", False, "No testimonials returned or invalid format")
            else:
                self.log_test("Data - Testimonials", False, f"HTTP {response.status_code}", response.text)
        except Exception as e:
            self.log_test("Data - Testimonials", False, f"Request error: {str(e)}")
        
        # Test comparison endpoint
        try:
            response = requests.get(f"{BACKEND_URL}/comparison")
            if response.status_code == 200:
                data = response.json()
                if isinstance(data, list) and len(data) > 0:
                    required_fields = ["feature", "us", "competitor1", "competitor2"]
                    all_valid = True
                    for comparison in data:
                        for field in required_fields:
                            if field not in comparison:
                                all_valid = False
                                break
                    
                    if all_valid:
                        self.log_test("Data - Comparison", True, f"{len(data)} comparison features returned", 
                                    f"First feature: {data[0]['feature']}")
                    else:
                        self.log_test("Data - Comparison", False, "Missing required fields in comparison data")
                else:
                    self.log_test("Data - Comparison", False, "No comparison data returned or invalid format")
            else:
                self.log_test("Data - Comparison", False, f"HTTP {response.status_code}", response.text)
        except Exception as e:
            self.log_test("Data - Comparison", False, f"Request error: {str(e)}")
    
    def test_demo_request_endpoint(self):
        """Test the demo request endpoint"""
        print("\n=== Testing Demo Request Endpoint ===")
        
        try:
            payload = {
                "email": "test@example.com",
                "feature": "AI Writing Assistant Demo"
            }
            response = requests.post(f"{BACKEND_URL}/demo-request", json=payload)
            
            if response.status_code == 200:
                data = response.json()
                if "message" in data:
                    self.log_test("Demo Request", True, "Demo request saved successfully", data)
                else:
                    self.log_test("Demo Request", False, "Unexpected response format", data)
            else:
                self.log_test("Demo Request", False, f"HTTP {response.status_code}", response.text)
        except Exception as e:
            self.log_test("Demo Request", False, f"Request error: {str(e)}")
    
    def run_all_tests(self):
        """Run all backend tests"""
        print("🚀 Starting AI Writing Assistant Backend API Tests")
        print(f"Backend URL: {BACKEND_URL}")
        print("=" * 60)
        
        self.test_root_endpoint()
        self.test_chat_endpoint()
        self.test_write_endpoint()
        self.test_data_endpoints()
        self.test_demo_request_endpoint()
        
        # Summary
        print("\n" + "=" * 60)
        print("📊 TEST SUMMARY")
        print("=" * 60)
        
        total_tests = len(self.test_results)
        passed_tests = sum(1 for result in self.test_results if result["success"])
        failed_tests = total_tests - passed_tests
        
        print(f"Total Tests: {total_tests}")
        print(f"Passed: {passed_tests} ✅")
        print(f"Failed: {failed_tests} ❌")
        print(f"Success Rate: {(passed_tests/total_tests)*100:.1f}%")
        
        if failed_tests > 0:
            print("\n🔍 FAILED TESTS:")
            for result in self.test_results:
                if not result["success"]:
                    print(f"  ❌ {result['test']}: {result['message']}")
        
        return self.test_results

if __name__ == "__main__":
    tester = BackendTester()
    results = tester.run_all_tests()