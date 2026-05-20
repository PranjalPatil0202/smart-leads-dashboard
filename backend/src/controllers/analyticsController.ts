import { Response, NextFunction } from 'express';
import { Lead } from '../models/Lead';
import { sendSuccess } from '../utils/apiResponse';
import { AuthenticatedRequest, LeadSource, LeadStatus } from '../types';

export const getAnalytics = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const isAdmin = req.user?.role === 'admin';
    const matchStage = isAdmin ? {} : { createdBy: req.user?.id };

    const [statusCounts, sourceCounts, monthlyTrend, totals] = await Promise.all([
      // Leads grouped by status
      Lead.aggregate<{ _id: LeadStatus; count: number }>([
        { $match: matchStage },
        { $group: { _id: '$status', count: { $sum: 1 } } },
        { $sort: { _id: 1 } },
      ]),

      // Leads grouped by source
      Lead.aggregate<{ _id: LeadSource; count: number }>([
        { $match: matchStage },
        { $group: { _id: '$source', count: { $sum: 1 } } },
        { $sort: { _id: 1 } },
      ]),

      // Monthly lead creation trend (last 6 months)
      Lead.aggregate<{ _id: { year: number; month: number }; count: number }>([
        {
          $match: {
            ...matchStage,
            createdAt: {
              $gte: new Date(new Date().setMonth(new Date().getMonth() - 5)),
            },
          },
        },
        {
          $group: {
            _id: {
              year: { $year: '$createdAt' },
              month: { $month: '$createdAt' },
            },
            count: { $sum: 1 },
          },
        },
        { $sort: { '_id.year': 1, '_id.month': 1 } },
      ]),

      // Total counts
      Lead.aggregate<{
        total: number;
        newLeads: number;
        qualified: number;
        lost: number;
      }>([
        { $match: matchStage },
        {
          $group: {
            _id: null,
            total: { $sum: 1 },
            newLeads: {
              $sum: { $cond: [{ $eq: ['$status', 'New'] }, 1, 0] },
            },
            qualified: {
              $sum: { $cond: [{ $eq: ['$status', 'Qualified'] }, 1, 0] },
            },
            lost: {
              $sum: { $cond: [{ $eq: ['$status', 'Lost'] }, 1, 0] },
            },
          },
        },
      ]),
    ]);

    const MONTH_NAMES = [
      'Jan','Feb','Mar','Apr','May','Jun',
      'Jul','Aug','Sep','Oct','Nov','Dec',
    ];

    // Fill missing months with zero
    const now = new Date();
    const filledMonthly = Array.from({ length: 6 }, (_, i) => {
      const d = new Date(now.getFullYear(), now.getMonth() - 5 + i, 1);
      const year = d.getFullYear();
      const month = d.getMonth() + 1;
      const found = monthlyTrend.find(
        (m: { _id: { year: number; month: number }; count: number }) =>
          m._id.year === year && m._id.month === month
      );
      return {
        label: `${MONTH_NAMES[month - 1] ?? ''} ${year}`,
        month,
        year,
        count: found?.count ?? 0,
      };
    });

    const totalsData = totals[0] ?? { total: 0, newLeads: 0, qualified: 0, lost: 0 };
    const conversionRate =
      totalsData.total > 0
        ? Math.round((totalsData.qualified / totalsData.total) * 100)
        : 0;

    sendSuccess(
      res,
      {
        totals: { ...totalsData, conversionRate },
        statusBreakdown: statusCounts,
        sourceBreakdown: sourceCounts,
        monthlyTrend: filledMonthly,
      },
      'Analytics retrieved successfully'
    );
  } catch (error) {
    next(error);
  }
};
