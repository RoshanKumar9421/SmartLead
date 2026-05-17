import { Request, Response, NextFunction } from 'express';
import Lead from '../models/Lead';
import { sendResponse } from '../utils/apiResponse';
import { AuthRequest } from '../middleware/authMiddleware';
import { Parser } from 'json2csv';
import { FilterQuery } from 'mongoose';
import { ILead } from '../types';

export const getLeads = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const page = parseInt(req.query.page as string, 10) || 1;
    const limit = parseInt(req.query.limit as string, 10) || 10;
    const startIndex = (page - 1) * limit;

    const { status, source, search, sort } = req.query;

    let query: FilterQuery<ILead> = {};

    if (status) query.status = status;
    if (source) query.source = source;

    if (search) {
      query.$or = [
        { name: { $regex: search as string, $options: 'i' } },
        { email: { $regex: search as string, $options: 'i' } },
      ];
    }

    let sortOption: any = { createdAt: -1 }; // latest by default
    if (sort === 'oldest') {
      sortOption = { createdAt: 1 };
    }

    const total = await Lead.countDocuments(query);
    const leads = await Lead.find(query)
      .sort(sortOption)
      .skip(startIndex)
      .limit(limit)
      .populate('createdBy', 'name email');

    res.status(200).json({
      success: true,
      data: leads,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    });
  } catch (error) {
    next(error);
  }
};

export const createLead = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    req.body.createdBy = req.user?._id;
    const lead = await Lead.create(req.body);
    sendResponse(res, 201, true, 'Lead created', lead);
  } catch (error) {
    next(error);
  }
};

export const getLead = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const lead = await Lead.findById(req.params.id).populate('createdBy', 'name email');
    
    if (!lead) {
      return sendResponse(res, 404, false, 'Lead not found');
    }

    if (req.user?.role !== 'admin' && lead.createdBy._id.toString() !== req.user?._id.toString()) {
      return sendResponse(res, 403, false, 'Not authorized to view this lead');
    }

    sendResponse(res, 200, true, 'Lead found', lead);
  } catch (error) {
    next(error);
  }
};

export const updateLead = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    let lead = await Lead.findById(req.params.id);

    if (!lead) {
      return sendResponse(res, 404, false, 'Lead not found');
    }

    if (req.user?.role !== 'admin' && lead.createdBy.toString() !== req.user?._id.toString()) {
      return sendResponse(res, 403, false, 'Not authorized to update this lead');
    }

    lead = await Lead.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    sendResponse(res, 200, true, 'Lead updated', lead);
  } catch (error) {
    next(error);
  }
};

export const deleteLead = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const lead = await Lead.findById(req.params.id);

    if (!lead) {
      return sendResponse(res, 404, false, 'Lead not found');
    }

    if (req.user?.role !== 'admin' && lead.createdBy.toString() !== req.user?._id.toString()) {
      return sendResponse(res, 403, false, 'Not authorized to delete this lead');
    }

    await lead.deleteOne();

    sendResponse(res, 200, true, 'Lead deleted', {});
  } catch (error) {
    next(error);
  }
};

export const exportLeadsCsv = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const leads = await Lead.find().sort({ createdAt: -1 });
    
    const fields = ['name', 'email', 'status', 'source', 'createdAt'];
    const opts = { fields };
    
    const parser = new Parser(opts);
    const csv = parser.parse(leads);

    res.header('Content-Type', 'text/csv');
    res.attachment('leads.csv');
    return res.send(csv);
  } catch (error) {
    next(error);
  }
};
