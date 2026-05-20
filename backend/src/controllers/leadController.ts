import { Response, NextFunction } from 'express';
import * as leadService from '../services/leadService';
import { sendSuccess } from '../utils/apiResponse';
import { AuthenticatedRequest, LeadSource, LeadStatus, SortOrder } from '../types';

export const createLead = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { name, email, status, source, notes } = req.body as {
      name: string;
      email: string;
      status?: LeadStatus;
      source: LeadSource;
      notes?: string;
    };

    const lead = await leadService.createLead({
      name,
      email,
      status,
      source,
      notes,
      createdBy: req.user!.id,
    });

    sendSuccess(res, { lead }, 'Lead created successfully', 201);
  } catch (error) {
    next(error);
  }
};

export const getLeads = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { search, status, source, sort, page, limit } = req.query as {
      search?: string;
      status?: LeadStatus;
      source?: LeadSource;
      sort?: SortOrder;
      page?: string;
      limit?: string;
    };

    const result = await leadService.getLeads({
      search,
      status,
      source,
      sort,
      page: page ? parseInt(page) : 1,
      limit: limit ? parseInt(limit) : 10,
      userId: req.user!.id,
      userRole: req.user!.role,
    });

    sendSuccess(res, result, 'Leads retrieved successfully');
  } catch (error) {
    next(error);
  }
};

export const getLeadById = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const lead = await leadService.getLeadById(
      req.params['id'] as string,
      req.user!.id,
      req.user!.role
    );

    sendSuccess(res, { lead }, 'Lead retrieved successfully');
  } catch (error) {
    next(error);
  }
};

export const updateLead = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { name, email, status, source, notes } = req.body as {
      name?: string;
      email?: string;
      status?: LeadStatus;
      source?: LeadSource;
      notes?: string;
    };

    const lead = await leadService.updateLead(
      req.params['id'] as string,
      { name, email, status, source, notes },
      req.user!.id,
      req.user!.role
    );

    sendSuccess(res, { lead }, 'Lead updated successfully');
  } catch (error) {
    next(error);
  }
};

export const deleteLead = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    await leadService.deleteLead(
      req.params['id'] as string,
      req.user!.id,
      req.user!.role
    );

    sendSuccess(res, null, 'Lead deleted successfully');
  } catch (error) {
    next(error);
  }
};

export const exportLeads = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const leads = await leadService.getAllLeadsForExport(
      req.user!.id,
      req.user!.role
    );

    const headers = ['ID', 'Name', 'Email', 'Status', 'Source', 'Notes', 'Created At'];
    const rows = leads.map((lead) => [
      lead._id.toString(),
      lead.name,
      lead.email,
      lead.status,
      lead.source,
      lead.notes ?? '',
      new Date(lead.createdAt).toISOString(),
    ]);

    const csvContent = [
      headers.join(','),
      ...rows.map((row) =>
        row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(',')
      ),
    ].join('\n');

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename="leads.csv"');
    res.status(200).send(csvContent);
  } catch (error) {
    next(error);
  }
};
