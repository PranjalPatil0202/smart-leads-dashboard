import { FilterQuery, SortOrder as MongoSortOrder } from 'mongoose';
import { Lead } from '../models/Lead';
import { ILead, LeadStatus, LeadSource, PaginatedResponse, SortOrder } from '../types';
import { AppError } from '../middleware/errorHandler';

interface CreateLeadInput {
  name: string;
  email: string;
  status?: LeadStatus;
  source: LeadSource;
  notes?: string;
  createdBy: string;
}

interface UpdateLeadInput {
  name?: string;
  email?: string;
  status?: LeadStatus;
  source?: LeadSource;
  notes?: string;
}

interface GetLeadsQuery {
  search?: string;
  status?: LeadStatus;
  source?: LeadSource;
  sort?: SortOrder;
  page?: number;
  limit?: number;
  userId?: string;
  userRole?: string;
}

const ITEMS_PER_PAGE = 10;

export const createLead = async (input: CreateLeadInput): Promise<ILead> => {
  const lead = await Lead.create(input);
  return lead.toObject() as ILead;
};

export const getLeads = async (
  query: GetLeadsQuery
): Promise<PaginatedResponse<ILead>> => {
  const {
    search,
    status,
    source,
    sort = 'latest',
    page = 1,
    limit = ITEMS_PER_PAGE,
    userId,
    userRole,
  } = query;

  const filter: FilterQuery<ILead> = {};

  // Role-based filtering: sales users see only their leads
  if (userRole === 'sales' && userId) {
    filter.createdBy = userId;
  }

  if (search) {
    filter.$or = [
      { name: { $regex: search, $options: 'i' } },
      { email: { $regex: search, $options: 'i' } },
    ];
  }

  if (status) {
    filter.status = status;
  }

  if (source) {
    filter.source = source;
  }

  const sortOrder: MongoSortOrder = sort === 'latest' ? -1 : 1;
  const skip = (page - 1) * limit;

  const [leads, totalItems] = await Promise.all([
    Lead.find(filter)
      .populate('createdBy', 'name email')
      .sort({ createdAt: sortOrder })
      .skip(skip)
      .limit(limit)
      .lean<ILead[]>(),
    Lead.countDocuments(filter),
  ]);

  const totalPages = Math.ceil(totalItems / limit);

  return {
    data: leads,
    pagination: {
      currentPage: page,
      totalPages,
      totalItems,
      itemsPerPage: limit,
      hasNextPage: page < totalPages,
      hasPrevPage: page > 1,
    },
  };
};

export const getLeadById = async (
  id: string,
  userId?: string,
  userRole?: string
): Promise<ILead> => {
  const lead = await Lead.findById(id)
    .populate('createdBy', 'name email')
    .lean<ILead>();

  if (!lead) {
    throw new AppError('Lead not found', 404);
  }

  // Sales users can only view their own leads
  if (userRole === 'sales' && userId && lead.createdBy.toString() !== userId) {
    throw new AppError('Access denied', 403);
  }

  return lead;
};

export const updateLead = async (
  id: string,
  input: UpdateLeadInput,
  userId?: string,
  userRole?: string
): Promise<ILead> => {
  const existing = await Lead.findById(id);

  if (!existing) {
    throw new AppError('Lead not found', 404);
  }

  if (userRole === 'sales' && userId && existing.createdBy.toString() !== userId) {
    throw new AppError('Access denied', 403);
  }

  const updated = await Lead.findByIdAndUpdate(id, input, {
    new: true,
    runValidators: true,
  })
    .populate('createdBy', 'name email')
    .lean<ILead>();

  if (!updated) {
    throw new AppError('Lead not found', 404);
  }

  return updated;
};

export const deleteLead = async (
  id: string,
  userId?: string,
  userRole?: string
): Promise<void> => {
  const existing = await Lead.findById(id);

  if (!existing) {
    throw new AppError('Lead not found', 404);
  }

  if (userRole === 'sales' && userId && existing.createdBy.toString() !== userId) {
    throw new AppError('Access denied', 403);
  }

  await Lead.findByIdAndDelete(id);
};

export const getAllLeadsForExport = async (
  userId?: string,
  userRole?: string
): Promise<ILead[]> => {
  const filter: FilterQuery<ILead> = {};

  if (userRole === 'sales' && userId) {
    filter.createdBy = userId;
  }

  return Lead.find(filter)
    .populate('createdBy', 'name email')
    .sort({ createdAt: -1 })
    .lean<ILead[]>();
};
