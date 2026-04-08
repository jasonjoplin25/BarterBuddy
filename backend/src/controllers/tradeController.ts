import { Response } from 'express';
import { TradePostModel, CreateTradePostInput } from '../models/TradePost';
import { AuthenticatedRequest } from '../middleware/auth';
import { ApiResponse } from '../types';

export class TradeController {
  static async createTrade(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const userId = req.user.id;
      const tradeData: CreateTradePostInput = req.body;
      const files = req.files as Express.Multer.File[];

      // Validate required fields
      if (!tradeData.title || !tradeData.description || !tradeData.category_id || !tradeData.trade_type || !tradeData.item_type) {
        res.status(400).json({
          success: false,
          message: 'Missing required fields',
          error: 'Title, description, category, trade type, and item type are required'
        } as ApiResponse);
        return;
      }

      // Process uploaded files
      if (files && files.length > 0) {
        const images: string[] = [];
        let video: string | null = null;

        files.forEach(file => {
          const filePath = `/uploads/${file.mimetype.startsWith('image/') ? 'images' : 'videos'}/${file.filename}`;
          
          if (file.mimetype.startsWith('image/')) {
            images.push(filePath);
          } else if (file.mimetype.startsWith('video/')) {
            video = filePath;
          }
        });

        tradeData.images = images;
        if (video) {
          (tradeData as any).video_url = video;
        }
      }

      const trade = await TradePostModel.create(userId, tradeData);

      res.status(201).json({
        success: true,
        message: 'Trade post created successfully',
        data: trade
      } as ApiResponse);

    } catch (error: any) {
      console.error('Create trade error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to create trade post',
        error: 'Internal server error'
      } as ApiResponse);
    }
  }

  static async getTrades(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const {
        trade_type,
        item_type,
        category_id,
        search,
        location,
        page = '1',
        limit = '12'
      } = req.query;

      const offset = (parseInt(page as string) - 1) * parseInt(limit as string);

      const filters = {
        trade_type: trade_type as 'offer' | 'request' | undefined,
        item_type: item_type as 'good' | 'service' | undefined,
        category_id: category_id ? parseInt(category_id as string) : undefined,
        search: search as string | undefined,
        location: location as string | undefined,
        limit: parseInt(limit as string),
        offset
      };

      const trades = await TradePostModel.findAll(filters);

      res.status(200).json({
        success: true,
        message: 'Trades retrieved successfully',
        data: {
          trades,
          pagination: {
            page: parseInt(page as string),
            limit: parseInt(limit as string),
            total: trades.length
          }
        }
      } as ApiResponse);

    } catch (error: any) {
      console.error('Get trades error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to retrieve trades',
        error: 'Internal server error'
      } as ApiResponse);
    }
  }

  static async getTrade(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const tradeId = parseInt(req.params.id);

      if (isNaN(tradeId)) {
        res.status(400).json({
          success: false,
          message: 'Invalid trade ID',
          error: 'Trade ID must be a number'
        } as ApiResponse);
        return;
      }

      const trade = await TradePostModel.findById(tradeId);

      if (!trade) {
        res.status(404).json({
          success: false,
          message: 'Trade not found',
          error: 'Trade post not found or inactive'
        } as ApiResponse);
        return;
      }

      res.status(200).json({
        success: true,
        message: 'Trade retrieved successfully',
        data: trade
      } as ApiResponse);

    } catch (error: any) {
      console.error('Get trade error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to retrieve trade',
        error: 'Internal server error'
      } as ApiResponse);
    }
  }

  static async updateTrade(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const userId = req.user.id;
      const tradeId = parseInt(req.params.id);
      const updateData: Partial<CreateTradePostInput> = req.body;

      if (isNaN(tradeId)) {
        res.status(400).json({
          success: false,
          message: 'Invalid trade ID',
          error: 'Trade ID must be a number'
        } as ApiResponse);
        return;
      }

      const trade = await TradePostModel.update(tradeId, userId, updateData);

      if (!trade) {
        res.status(404).json({
          success: false,
          message: 'Trade not found or unauthorized',
          error: 'Trade post not found or you do not have permission to update it'
        } as ApiResponse);
        return;
      }

      res.status(200).json({
        success: true,
        message: 'Trade updated successfully',
        data: trade
      } as ApiResponse);

    } catch (error: any) {
      console.error('Update trade error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to update trade',
        error: 'Internal server error'
      } as ApiResponse);
    }
  }

  static async updateTradeWithFiles(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const userId = req.user.id;
      const tradeId = parseInt(req.params.id);

      if (isNaN(tradeId)) {
        res.status(400).json({
          success: false,
          message: 'Invalid trade ID',
          error: 'Trade ID must be a number'
        } as ApiResponse);
        return;
      }

      // Get the existing trade to verify ownership
      const existingTrade = await TradePostModel.findById(tradeId);
      if (!existingTrade || existingTrade.user_id !== userId) {
        res.status(404).json({
          success: false,
          message: 'Trade not found or unauthorized',
          error: 'Trade not found or you do not have permission to update it'
        } as ApiResponse);
        return;
      }

      // Process uploaded files
      const files = req.files as Express.Multer.File[];
      let imagePaths: string[] = [];
      let videoPath: string | null = null;

      if (files && files.length > 0) {
        // Count file types for validation
        const imageFiles = files.filter(file => file.mimetype.startsWith('image/'));
        const videoFiles = files.filter(file => file.mimetype === 'video/mp4');

        // Validate file counts
        if (imageFiles.length > 15) {
          res.status(400).json({
            success: false,
            message: 'Maximum 15 images allowed',
            error: 'TOO_MANY_IMAGES'
          } as ApiResponse);
          return;
        }

        if (videoFiles.length > 1) {
          res.status(400).json({
            success: false,
            message: 'Only 1 video allowed',
            error: 'TOO_MANY_VIDEOS'
          } as ApiResponse);
          return;
        }

        // Process files
        files.forEach(file => {
          const filePath = `/uploads/${file.mimetype.startsWith('image/') ? 'images' : 'videos'}/${file.filename}`;
          
          if (file.mimetype.startsWith('image/')) {
            imagePaths.push(filePath);
          } else if (file.mimetype === 'video/mp4') {
            videoPath = filePath;
          }
        });
      }

      // Get existing images and video from request body
      const existingImages = req.body.existingImages ? JSON.parse(req.body.existingImages) : [];
      const removeVideo = req.body.removeVideo === 'true';

      // Combine existing and new images
      const allImages = [...existingImages, ...imagePaths];

      // Determine final video URL
      let finalVideoUrl: string | undefined = existingTrade.video_url || undefined;
      if (removeVideo) {
        finalVideoUrl = undefined;
      }
      if (videoPath) {
        finalVideoUrl = videoPath;
      }

      // Update trade data
      const updateData: any = {
        title: req.body.title,
        description: req.body.description,
        category_id: parseInt(req.body.category_id),
        trade_type: req.body.trade_type,
        item_type: req.body.item_type,
        value_estimate: req.body.value_estimate ? parseFloat(req.body.value_estimate) : undefined,
        location: req.body.location || undefined,
        tags: req.body.tags ? JSON.parse(req.body.tags) : [],
        images: allImages,
        video_url: finalVideoUrl
      };

      const updatedTrade = await TradePostModel.update(tradeId, userId, updateData);

      if (!updatedTrade) {
        res.status(500).json({
          success: false,
          message: 'Failed to update trade',
          error: 'Database update failed'
        } as ApiResponse);
        return;
      }

      res.status(200).json({
        success: true,
        message: 'Trade updated successfully',
        data: updatedTrade
      } as ApiResponse);

    } catch (error: any) {
      console.error('Update trade with files error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to update trade',
        error: 'Internal server error'
      } as ApiResponse);
    }
  }

  static async deleteTrade(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const userId = req.user.id;
      const tradeId = parseInt(req.params.id);

      if (isNaN(tradeId)) {
        res.status(400).json({
          success: false,
          message: 'Invalid trade ID',
          error: 'Trade ID must be a number'
        } as ApiResponse);
        return;
      }

      const deleted = await TradePostModel.delete(tradeId, userId);

      if (!deleted) {
        res.status(404).json({
          success: false,
          message: 'Trade not found or unauthorized',
          error: 'Trade post not found or you do not have permission to delete it'
        } as ApiResponse);
        return;
      }

      res.status(200).json({
        success: true,
        message: 'Trade deleted successfully'
      } as ApiResponse);

    } catch (error: any) {
      console.error('Delete trade error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to delete trade',
        error: 'Internal server error'
      } as ApiResponse);
    }
  }

  static async getMyTrades(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const userId = req.user.id;
      const trades = await TradePostModel.findByUserId(userId);

      res.status(200).json({
        success: true,
        message: 'Your trades retrieved successfully',
        data: trades
      } as ApiResponse);

    } catch (error: any) {
      console.error('Get my trades error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to retrieve your trades',
        error: 'Internal server error'
      } as ApiResponse);
    }
  }

  static async getCategories(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const categories = await TradePostModel.getCategories();

      res.status(200).json({
        success: true,
        message: 'Categories retrieved successfully',
        data: categories
      } as ApiResponse);

    } catch (error: any) {
      console.error('Get categories error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to retrieve categories',
        error: 'Internal server error'
      } as ApiResponse);
    }
  }

  static async uploadFiles(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const files = req.files as Express.Multer.File[];
      
      if (!files || files.length === 0) {
        res.status(400).json({
          success: false,
          message: 'No files uploaded',
          error: 'No files provided'
        } as ApiResponse);
        return;
      }

      // Separate images and videos
      const images: string[] = [];
      let video: string | null = null;

      files.forEach(file => {
        const filePath = `/uploads/${file.mimetype.startsWith('image/') ? 'images' : 'videos'}/${file.filename}`;
        
        if (file.mimetype.startsWith('image/')) {
          images.push(filePath);
        } else if (file.mimetype.startsWith('video/')) {
          video = filePath;
        }
      });

      res.status(200).json({
        success: true,
        message: 'Files uploaded successfully',
        data: {
          images,
          video,
          totalFiles: files.length
        }
      } as ApiResponse);

    } catch (error: any) {
      console.error('Upload files error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to upload files',
        error: 'Internal server error'
      } as ApiResponse);
    }
  }
}