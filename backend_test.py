import requests
import sys
from datetime import datetime
import json

class AIGeneratorAPITester:
    def __init__(self, base_url="https://realtime-aigenerator.preview.emergentagent.com"):
        self.base_url = base_url
        self.api_url = f"{base_url}/api"
        self.session_token = None
        self.tests_run = 0
        self.tests_passed = 0
        self.test_results = []

    def log_test(self, name, success, details=""):
        """Log test result"""
        self.tests_run += 1
        if success:
            self.tests_passed += 1
            print(f"✅ {name} - PASSED")
        else:
            print(f"❌ {name} - FAILED: {details}")
        
        self.test_results.append({
            "test": name,
            "success": success,
            "details": details
        })

    def run_test(self, name, method, endpoint, expected_status, data=None, headers=None):
        """Run a single API test"""
        url = f"{self.api_url}/{endpoint}"
        test_headers = {'Content-Type': 'application/json'}
        
        if headers:
            test_headers.update(headers)
        
        if self.session_token:
            test_headers['Authorization'] = f'Bearer {self.session_token}'

        print(f"\n🔍 Testing {name}...")
        print(f"   URL: {url}")
        
        try:
            if method == 'GET':
                response = requests.get(url, headers=test_headers, timeout=10)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=test_headers, timeout=10)
            elif method == 'PUT':
                response = requests.put(url, json=data, headers=test_headers, timeout=10)
            elif method == 'DELETE':
                response = requests.delete(url, headers=test_headers, timeout=10)

            success = response.status_code == expected_status
            
            if success:
                self.log_test(name, True)
                try:
                    return True, response.json()
                except:
                    return True, response.text
            else:
                error_msg = f"Expected {expected_status}, got {response.status_code}"
                try:
                    error_detail = response.json()
                    error_msg += f" - {error_detail}"
                except:
                    error_msg += f" - {response.text[:200]}"
                
                self.log_test(name, False, error_msg)
                return False, {}

        except requests.exceptions.Timeout:
            self.log_test(name, False, "Request timeout")
            return False, {}
        except requests.exceptions.ConnectionError:
            self.log_test(name, False, "Connection error")
            return False, {}
        except Exception as e:
            self.log_test(name, False, f"Error: {str(e)}")
            return False, {}

    def test_health_endpoints(self):
        """Test basic health endpoints"""
        print("\n" + "="*50)
        print("TESTING HEALTH ENDPOINTS")
        print("="*50)
        
        # Test root endpoint
        self.run_test("Root API Endpoint", "GET", "", 200)
        
        # Test health endpoint
        self.run_test("Health Check", "GET", "health", 200)

    def test_public_endpoints(self):
        """Test public endpoints that don't require auth"""
        print("\n" + "="*50)
        print("TESTING PUBLIC ENDPOINTS")
        print("="*50)
        
        # Test plans endpoint
        success, plans_data = self.run_test("Get Subscription Plans", "GET", "plans", 200)
        if success and isinstance(plans_data, list):
            print(f"   Found {len(plans_data)} subscription plans")
            for plan in plans_data:
                if isinstance(plan, dict):
                    print(f"   - {plan.get('name', 'Unknown')}: ₹{plan.get('price', 0)}/month")
        
        # Test templates endpoint
        success, templates_data = self.run_test("Get Prompt Templates", "GET", "templates", 200)
        if success and isinstance(templates_data, list):
            print(f"   Found {len(templates_data)} prompt templates")
            for template in templates_data[:3]:  # Show first 3
                if isinstance(template, dict):
                    print(f"   - {template.get('name', 'Unknown')}: {template.get('category', 'Unknown')}")
        
        # Test public gallery
        success, gallery_data = self.run_test("Get Public Gallery", "GET", "gallery/public", 200)
        if success and isinstance(gallery_data, list):
            print(f"   Found {len(gallery_data)} public generations")

    def test_auth_endpoints(self):
        """Test authentication endpoints"""
        print("\n" + "="*50)
        print("TESTING AUTH ENDPOINTS")
        print("="*50)
        
        # Test /auth/me without token (should fail)
        self.run_test("Get User Info (No Auth)", "GET", "auth/me", 401)
        
        # Test session creation with invalid session_id (should fail)
        self.run_test("Create Session (Invalid)", "POST", "auth/session", 400, 
                     data={"session_id": "invalid_session_id"})

    def test_protected_endpoints_without_auth(self):
        """Test protected endpoints without authentication (should all fail)"""
        print("\n" + "="*50)
        print("TESTING PROTECTED ENDPOINTS (NO AUTH)")
        print("="*50)
        
        # These should all return 401
        protected_endpoints = [
            ("Get User Credits", "GET", "credits"),
            ("Get User Generations", "GET", "generations"),
            ("Generate Image", "POST", "generate/image", {"prompt": "test", "style": "realistic"}),
            ("Generate Video", "POST", "generate/video", {"prompt": "test", "duration": 4}),
        ]
        
        for name, method, endpoint, *data in protected_endpoints:
            test_data = data[0] if data else None
            self.run_test(name, method, endpoint, 401, data=test_data)

    def test_cors_headers(self):
        """Test CORS configuration"""
        print("\n" + "="*50)
        print("TESTING CORS CONFIGURATION")
        print("="*50)
        
        try:
            response = requests.options(f"{self.api_url}/health", timeout=10)
            cors_headers = {
                'Access-Control-Allow-Origin': response.headers.get('Access-Control-Allow-Origin'),
                'Access-Control-Allow-Methods': response.headers.get('Access-Control-Allow-Methods'),
                'Access-Control-Allow-Headers': response.headers.get('Access-Control-Allow-Headers'),
            }
            
            has_cors = any(cors_headers.values())
            self.log_test("CORS Headers Present", has_cors, 
                         f"Headers: {cors_headers}" if has_cors else "No CORS headers found")
            
        except Exception as e:
            self.log_test("CORS Headers Test", False, f"Error: {str(e)}")

    def run_all_tests(self):
        """Run all backend tests"""
        print("🚀 Starting AI Generator Platform Backend Tests")
        print(f"🌐 Testing against: {self.base_url}")
        print(f"⏰ Started at: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")
        
        # Run test suites
        self.test_health_endpoints()
        self.test_public_endpoints()
        self.test_auth_endpoints()
        self.test_protected_endpoints_without_auth()
        self.test_cors_headers()
        
        # Print summary
        print("\n" + "="*60)
        print("TEST SUMMARY")
        print("="*60)
        print(f"📊 Tests Run: {self.tests_run}")
        print(f"✅ Tests Passed: {self.tests_passed}")
        print(f"❌ Tests Failed: {self.tests_run - self.tests_passed}")
        print(f"📈 Success Rate: {(self.tests_passed/self.tests_run*100):.1f}%")
        
        # Show failed tests
        failed_tests = [r for r in self.test_results if not r['success']]
        if failed_tests:
            print(f"\n❌ FAILED TESTS ({len(failed_tests)}):")
            for test in failed_tests:
                print(f"   • {test['test']}: {test['details']}")
        
        return self.tests_passed == self.tests_run

def main():
    tester = AIGeneratorAPITester()
    success = tester.run_all_tests()
    return 0 if success else 1

if __name__ == "__main__":
    sys.exit(main())