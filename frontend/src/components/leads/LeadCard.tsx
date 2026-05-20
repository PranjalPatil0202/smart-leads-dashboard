import React from 'react';
import { Link } from 'react-router-dom';
import { Mail, Calendar, Pencil, Trash2, Eye } from 'lucide-react';
import { Lead } from '../../types';
import { Badge, Button } from '../ui';
import { formatDate, getStatusColor, getSourceColor, getInitials, cn } from '../../utils';

interface LeadCardProps {
  lead: Lead;
  onDelete: (id: string) => void;
  isDeleting?: boolean;
}

export const LeadCard: React.FC<LeadCardProps> = ({
  lead,
  onDelete,
  isDeleting,
}) => {
  return (
    <div className="card p-5 hover:shadow-card-hover transition-all duration-200 animate-slide-up group">
      <div className="flex items-start justify-between gap-3 mb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-brand-500 to-brand-700 flex items-center justify-center text-white text-sm font-bold flex-shrink-0">
            {getInitials(lead.name)}
          </div>
          <div>
            <Link
              to={`/leads/${lead._id}`}
              className="text-sm font-semibold text-surface-900 hover:text-brand-600 transition-colors leading-tight"
            >
              {lead.name}
            </Link>
            <div className="flex items-center gap-1 mt-0.5">
              <Mail className="w-3 h-3 text-surface-400" />
              <span className="text-xs text-surface-500">{lead.email}</span>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-1.5">
          <Badge className={getStatusColor(lead.status)}>{lead.status}</Badge>
        </div>
      </div>

      <div className="flex items-center gap-2 mb-4">
        <Badge className={getSourceColor(lead.source)}>{lead.source}</Badge>
      </div>

      {lead.notes && (
        <p className="text-xs text-surface-500 bg-surface-50 rounded-lg p-2.5 mb-4 line-clamp-2">
          {lead.notes}
        </p>
      )}

      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1 text-xs text-surface-400">
          <Calendar className="w-3 h-3" />
          <span>{formatDate(lead.createdAt)}</span>
        </div>
        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
          <Link to={`/leads/${lead._id}`}>
            <Button variant="ghost" size="sm" leftIcon={<Eye className="w-3.5 h-3.5" />}>
              View
            </Button>
          </Link>
          <Link to={`/leads/${lead._id}/edit`}>
            <Button variant="ghost" size="sm" leftIcon={<Pencil className="w-3.5 h-3.5" />}>
              Edit
            </Button>
          </Link>
          <Button
            variant="ghost"
            size="sm"
            className="text-red-500 hover:text-red-600 hover:bg-red-50"
            leftIcon={<Trash2 className="w-3.5 h-3.5" />}
            onClick={() => onDelete(lead._id)}
            isLoading={isDeleting}
          >
            Delete
          </Button>
        </div>
      </div>
    </div>
  );
};

// ===== TABLE ROW =====
interface LeadRowProps {
  lead: Lead;
  onDelete: (id: string) => void;
  isDeleting?: boolean;
}

export const LeadRow: React.FC<LeadRowProps> = ({ lead, onDelete, isDeleting }) => (
  <tr className="hover:bg-surface-50 transition-colors group border-b border-surface-100 last:border-0">
    <td className="px-4 py-3.5">
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-brand-500 to-brand-700 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
          {getInitials(lead.name)}
        </div>
        <div>
          <Link
            to={`/leads/${lead._id}`}
            className="text-sm font-medium text-surface-900 hover:text-brand-600 transition-colors"
          >
            {lead.name}
          </Link>
          <p className="text-xs text-surface-500">{lead.email}</p>
        </div>
      </div>
    </td>
    <td className="px-4 py-3.5">
      <Badge className={cn(getStatusColor(lead.status))}>{lead.status}</Badge>
    </td>
    <td className="px-4 py-3.5">
      <Badge className={cn(getSourceColor(lead.source))}>{lead.source}</Badge>
    </td>
    <td className="px-4 py-3.5 text-sm text-surface-600">
      {formatDate(lead.createdAt)}
    </td>
    <td className="px-4 py-3.5">
      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
        <Link to={`/leads/${lead._id}`}>
          <Button variant="ghost" size="sm" leftIcon={<Eye className="w-3.5 h-3.5" />}>
            View
          </Button>
        </Link>
        <Link to={`/leads/${lead._id}/edit`}>
          <Button variant="ghost" size="sm" leftIcon={<Pencil className="w-3.5 h-3.5" />}>
            Edit
          </Button>
        </Link>
        <Button
          variant="ghost"
          size="sm"
          className="text-red-500 hover:bg-red-50"
          leftIcon={<Trash2 className="w-3.5 h-3.5" />}
          onClick={() => onDelete(lead._id)}
          isLoading={isDeleting}
        >
          Delete
        </Button>
      </div>
    </td>
  </tr>
);
