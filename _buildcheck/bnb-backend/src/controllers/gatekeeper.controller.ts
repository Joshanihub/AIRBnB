import { Request, Response } from 'express';
import logger from '../utils/logger.js';

export const showGatekeeperLogin = (req: Request, res: Response) => {
  console.log('🔐 GATEKEEPER: Showing login page');
  
  const html = `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Super Admin Access - Gatekeeper</title>
    <style>
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }

        body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            min-height: 100vh;
            display: flex;
            align-items: center;
            justify-content: center;
        }

        .gatekeeper-container {
            background: rgba(255, 255, 255, 0.95);
            backdrop-filter: blur(10px);
            border-radius: 20px;
            padding: 3rem;
            box-shadow: 0 20px 40px rgba(0, 0, 0, 0.1);
            border: 1px solid rgba(255, 255, 255, 0.2);
            max-width: 400px;
            width: 100%;
            margin: 20px;
        }

        .gatekeeper-header {
            text-align: center;
            margin-bottom: 2rem;
        }

        .gatekeeper-icon {
            width: 60px;
            height: 60px;
            background: linear-gradient(135deg, #667eea, #764ba2);
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            margin: 0 auto 1rem;
            font-size: 24px;
            color: white;
        }

        .gatekeeper-title {
            font-size: 1.5rem;
            font-weight: 700;
            color: #333;
            margin-bottom: 0.5rem;
        }

        .gatekeeper-subtitle {
            color: #666;
            font-size: 0.9rem;
        }

        .gatekeeper-form {
            display: flex;
            flex-direction: column;
            gap: 1.5rem;
        }

        .form-group {
            display: flex;
            flex-direction: column;
            gap: 0.5rem;
        }

        .form-label {
            font-weight: 600;
            color: #333;
            font-size: 0.9rem;
        }

        .form-input {
            padding: 0.75rem 1rem;
            border: 2px solid #e1e5e9;
            border-radius: 10px;
            font-size: 1rem;
            transition: all 0.3s ease;
            background: white;
        }

        .form-input:focus {
            outline: none;
            border-color: #667eea;
            box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
        }

        .gatekeeper-button {
            background: linear-gradient(135deg, #667eea, #764ba2);
            color: white;
            border: none;
            padding: 0.875rem 1.5rem;
            border-radius: 10px;
            font-size: 1rem;
            font-weight: 600;
            cursor: pointer;
            transition: all 0.3s ease;
            margin-top: 1rem;
        }

        .gatekeeper-button:hover {
            transform: translateY(-2px);
            box-shadow: 0 10px 20px rgba(102, 126, 234, 0.3);
        }

        .gatekeeper-button:disabled {
            opacity: 0.6;
            cursor: not-allowed;
            transform: none;
        }

        .error-message {
            background: #fee;
            color: #c33;
            padding: 0.75rem;
            border-radius: 8px;
            font-size: 0.9rem;
            border: 1px solid #fcc;
            display: none;
        }

        .security-notice {
            background: #f8f9fa;
            border: 1px solid #dee2e6;
            border-radius: 8px;
            padding: 1rem;
            margin-top: 1.5rem;
            font-size: 0.8rem;
            color: #6c757d;
        }

        .security-notice h4 {
            color: #495057;
            margin-bottom: 0.5rem;
            font-size: 0.9rem;
        }

        .loading {
            display: none;
            text-align: center;
            margin-top: 1rem;
        }

        .spinner {
            border: 3px solid #f3f3f3;
            border-top: 3px solid #667eea;
            border-radius: 50%;
            width: 20px;
            height: 20px;
            animation: spin 1s linear infinite;
            display: inline-block;
            margin-right: 0.5rem;
        }

        @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
        }
    </style>
</head>
<body>
    <div class="gatekeeper-container">
        <div class="gatekeeper-header">
            <div class="gatekeeper-icon">🔐</div>
            <h1 class="gatekeeper-title">Super Admin Access</h1>
            <p class="gatekeeper-subtitle">Enter gatekeeper credentials to continue</p>
        </div>

        <div class="error-message" id="errorMessage">
            Invalid credentials. Please try again.
        </div>

        <form class="gatekeeper-form" id="gatekeeperForm">
            <div class="form-group">
                <label class="form-label" for="username">Gatekeeper Username</label>
                <input 
                    type="text" 
                    id="username" 
                    name="username" 
                    class="form-input" 
                    required 
                    autocomplete="username"
                    placeholder="gatekeeper@bnb.app"
                >
            </div>

            <div class="form-group">
                <label class="form-label" for="password">Gatekeeper Password</label>
                <input 
                    type="password" 
                    id="password" 
                    name="password" 
                    class="form-input" 
                    required 
                    autocomplete="current-password"
                    placeholder="Enter gatekeeper password"
                >
            </div>

            <button type="submit" class="gatekeeper-button" id="submitBtn">
                Access Super Admin Login
            </button>

            <div class="loading" id="loading">
                <div class="spinner"></div>
                Verifying credentials...
            </div>
        </form>

        <div class="security-notice">
            <h4>🛡️ Security Notice</h4>
            <p>This is the first layer of security for super admin access. You will need to authenticate again on the next screen to access the dashboard.</p>
            <p><strong>Development credentials:</strong> gatekeeper@bnb.app / Gatekeeper@12345</p>
        </div>
    </div>

    <script>
        document.getElementById('gatekeeperForm').addEventListener('submit', async (e) => {
            e.preventDefault();
            
            const username = document.getElementById('username').value;
            const password = document.getElementById('password').value;
            const submitBtn = document.getElementById('submitBtn');
            const loading = document.getElementById('loading');
            const errorMessage = document.getElementById('errorMessage');
            
            // Hide previous error
            errorMessage.style.display = 'none';
            
            // Show loading state
            submitBtn.disabled = true;
            loading.style.display = 'block';
            
            try {
                const response = await fetch('/api/auth/super-admin/gatekeeper/verify', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({ username, password }),
                    credentials: 'include'
                });
                
                const data = await response.json();
                
                if (response.ok && data.success) {
                    // Store gatekeeper session
                    localStorage.setItem('gatekeeperAuthorized', 'true');
                    localStorage.setItem('gatekeeperToken', data.token);
                    
                    // Redirect to super admin login page
                    window.location.href = '/super-admin/login';
                } else {
                    throw new Error(data.message || 'Authentication failed');
                }
            } catch (error) {
                console.error('Gatekeeper auth error:', error);
                errorMessage.textContent = error.message || 'Invalid credentials. Please try again.';
                errorMessage.style.display = 'block';
            } finally {
                submitBtn.disabled = false;
                loading.style.display = 'none';
            }
        });

        // Check if already authorized
        window.addEventListener('load', () => {
            const gatekeeperAuthorized = localStorage.getItem('gatekeeperAuthorized');
            const gatekeeperToken = localStorage.getItem('gatekeeperToken');
            
            if (gatekeeperAuthorized === 'true' && gatekeeperToken) {
                // Verify the token is still valid
                fetch('/api/auth/super-admin/gatekeeper/check', {
                    method: 'GET',
                    headers: {
                        'X-Gatekeeper-Auth': gatekeeperToken
                    },
                    credentials: 'include'
                })
                .then(response => {
                    if (response.ok) {
                        window.location.href = '/super-admin/login';
                    } else {
                        // Clear invalid session
                        localStorage.removeItem('gatekeeperAuthorized');
                        localStorage.removeItem('gatekeeperToken');
                    }
                })
                .catch(() => {
                    // Clear invalid session
                    localStorage.removeItem('gatekeeperAuthorized');
                    localStorage.removeItem('gatekeeperToken');
                });
            }
        });
    </script>
</body>
</html>
  `;
  
  res.setHeader('Content-Type', 'text/html');
  res.send(html);
};

export const verifyGatekeeperCredentials = async (req: Request, res: Response) => {
  try {
    const { username, password } = req.body;
    
    console.log('🔐 GATEKEEPER: Verifying credentials');
    console.log('👤 Username:', username);
    
    const expectedUsername = 'gatekeeper@bnb.app';
    const expectedPassword = 'Gatekeeper@12345';
    const gatekeeperSecretKey = 'dev-gatekeeper-secret-key-2024';
    
    if (username !== expectedUsername || password !== expectedPassword) {
      console.log('❌ GATEKEEPER: Invalid credentials');
      logger.warn(`Gatekeeper: Failed login attempt for username: ${username} from ${req.ip}`);
      return res.status(401).json({ 
        success: false, 
        message: 'Invalid gatekeeper credentials' 
      });
    }
    
    console.log('✅ GATEKEEPER: Credentials verified');
    logger.info(`Gatekeeper: Successful login for username: ${username} from ${req.ip}`);
    
    // Return success with the gatekeeper token
    res.json({ 
      success: true, 
      message: 'Gatekeeper authentication successful',
      token: gatekeeperSecretKey
    });
    
  } catch (error: any) {
    console.error('❌ GATEKEEPER: Verification error:', error);
    logger.error(`Gatekeeper verification error: ${error.message}`);
    res.status(500).json({ 
      success: false, 
      message: 'Internal server error' 
    });
  }
};

export const checkGatekeeperAuth = (req: Request, res: Response) => {
  const gatekeeperAuth = req.headers['x-gatekeeper-auth'] as string;
  const expectedGatekeeperKey = process.env.GATEKEEPER_SECRET_KEY;
  
  if (!expectedGatekeeperKey || gatekeeperAuth !== expectedGatekeeperKey) {
    return res.status(401).json({ 
      success: false, 
      message: 'Invalid or expired gatekeeper session' 
    });
  }
  
  res.json({ 
    success: true, 
    message: 'Gatekeeper session valid' 
  });
};
