import { Router } from 'express';
import { createClient } from '@supabase/supabase-js';
import { prisma } from '../config/database';
import { CustomError } from '../middleware/errorHandler';
import { authRateLimiterMiddleware } from '../middleware/rateLimiter';
import { logger } from '../utils/logger';

const router = Router();

const supabase = createClient(
  process.env.SUPABASE_URL!,
  process.env.SUPABASE_ANON_KEY!
);

/**
 * @route   POST /api/auth/register
 * @desc    Register a new user via Supabase
 * @access  Public
 */
router.post('/register', authRateLimiterMiddleware, async (req, res) => {
  try {
    const { name, email, password, role = 'FARMER' } = req.body;

    // Validate input
    if (!name || !email || !password) {
      throw new CustomError('Name, email, and password are required', 400);
    }

    if (password.length < 6) {
      throw new CustomError('Password must be at least 6 characters long', 400);
    }

    // Register user with Supabase
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: name,
          role: role
        }
      }
    });

    if (error) {
      throw new CustomError(error.message, 400);
    }

    if (data.user) {
      // Create user in our database
      const user = await prisma.user.create({
        data: {
          id: data.user.id,
          name,
          email,
          password: '', // Not needed with Supabase Auth
          role
        },
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
          createdAt: true
        }
      });

      res.status(201).json({
        success: true,
        data: {
          user,
          message: 'Registration successful. Please check your email to verify your account.'
        }
      });
    }
  } catch (error) {
    logger.error('Registration error:', error);
    if (error instanceof CustomError) {
      res.status(error.statusCode).json({
        success: false,
        error: error.message
      });
    } else {
      res.status(500).json({
        success: false,
        error: 'Registration failed'
      });
    }
  }
});

/**
 * @route   POST /api/auth/login
 * @desc    Login user via Supabase
 * @access  Public
 */
router.post('/login', authRateLimiterMiddleware, async (req, res) => {
  try {
    const { email, password } = req.body;

    // Validate input
    if (!email || !password) {
      throw new CustomError('Email and password are required', 400);
    }

    // Sign in with Supabase
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password
    });

    if (error) {
      throw new CustomError(error.message, 401);
    }

    if (data.user) {
      // Get user from our database
      let user = await prisma.user.findUnique({
        where: { id: data.user.id },
        select: {
          id: true,
          name: true,
          email: true,
          role: true
        }
      });

      // Create user if they don't exist in our database
      if (!user) {
        user = await prisma.user.create({
          data: {
            id: data.user.id,
            email: data.user.email!,
            name: data.user.user_metadata?.full_name || data.user.email!.split('@')[0],
            password: '',
            role: data.user.user_metadata?.role || 'FARMER'
          },
          select: {
            id: true,
            name: true,
            email: true,
            role: true
          }
        });
      }

      res.json({
        success: true,
        data: {
          user,
          session: data.session
        }
      });
    }
  } catch (error) {
    logger.error('Login error:', error);
    if (error instanceof CustomError) {
      res.status(error.statusCode).json({
        success: false,
        error: error.message
      });
    } else {
      res.status(500).json({
        success: false,
        error: 'Login failed'
      });
    }
  }
});

/**
 * @route   GET /api/auth/me
 * @desc    Get current user profile
 * @access  Private
 */
router.get('/me', async (req, res) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');

    if (!token) {
      throw new CustomError('No token provided', 401);
    }

    // Verify token with Supabase
    const { data: { user }, error } = await supabase.auth.getUser(token);

    if (error || !user) {
      throw new CustomError('Invalid token', 401);
    }
    
    const dbUser = await prisma.user.findUnique({
      where: { id: user.id },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        createdAt: true,
        farms: {
          select: {
            id: true,
            name: true,
            area: true,
            cropType: true
          }
        }
      }
    });

    if (!dbUser) {
      throw new CustomError('User not found', 404);
    }

    res.json({
      success: true,
      data: dbUser
    });
  } catch (error) {
    logger.error('Get profile error:', error);
    if (error instanceof CustomError) {
      res.status(error.statusCode).json({
        success: false,
        error: error.message
      });
    } else {
      res.status(500).json({
        success: false,
        error: 'Failed to get profile'
      });
    }
  }
});

export default router; 