import React, { useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import {
  Mail,
  Calendar,
  User,
  Pencil,
  Trash2,
  ArrowLeft,
  Clock,
  FileText,
} from 'lucide-react';
import { useLead, useDeleteLead } from '../hooks/useLeads';
import { PageHeader } from '../components/layout/Sidebar';
import {
  Badge,
  Button,
  Spinner,
  ConfirmDialog,
  Card,
  EmptyState,
} from '../components/ui';
import {
  getStatusColor,
  getSourceColor,
  formatDateTime,
  getInitials,
} from '../utils';

const DetailRow: React.FC<{
  icon: React.ReactNode;
  label: string;
  value: React.ReactNode;
}> = ({ icon, label, value }) => (
  <div className="flex items-start gap-3 py-3 border-b border-surface-100 last:border-0">
    <div className="w-8 h-8 rounded-lg bg-surface-100 flex items-center justify-center text-surface-500 flex-shrink-0 mt-0.5">
      {icon}
    </div>
    <div>
      <p className="text-xs font-medium text-surface-400 uppercase tracking-wider mb-0.5">
        {label}
      </p>
      <div className="text-sm text-surface-900">{value}</div>
    </div>
  </div>
);

const LeadDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);

  const { data, isLoading } = useLead(id ?? '');
  const deleteMutation = useDeleteLead();

  const lead = data?.data?.lead;

  const handleDelete = () => {
    if (!id) return;
    deleteMutation.mutate(id, {
      onSuccess: () => navigate('/leads'),
    });
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Spinner size="lg" />
      </div>
    );
  }

  if (!lead) {
    return (
      <EmptyState
        title="Lead not found"
        description="This lead may have been deleted or doesn't exist."
        action={
          <Link to="/leads">
            <Button leftIcon={<ArrowLeft className="w-4 h-4" />}>
              Back to Leads
            </Button>
          </Link>
        }
      />
    );
  }

  return (
    <div className="animate-fade-in">
      <PageHeader
        title={lead.name}
        subtitle="Lead details and information"
        breadcrumbs={[
          { label: 'Dashboard', path: '/dashboard' },
          { label: 'Leads', path: '/leads' },
          { label: lead.name },
        ]}
        action={
          <div className="flex items-center gap-2">
            <Link to={`/leads/${id}/edit`}>
              <Button
                variant="secondary"
                size="sm"
                leftIcon={<Pencil className="w-4 h-4" />}
              >
                Edit
              </Button>
            </Link>
            <Button
              variant="danger"
              size="sm"
              leftIcon={<Trash2 className="w-4 h-4" />}
              onClick={() => setShowDeleteDialog(true)}
            >
              Delete
            </Button>
          </div>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Info */}
        <div className="lg:col-span-2 space-y-6">
          <Card className="p-6">
            <div className="flex items-center gap-4 mb-6">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-brand-500 to-brand-700 flex items-center justify-center text-white text-xl font-bold flex-shrink-0">
                {getInitials(lead.name)}
              </div>
              <div>
                <h2 className="text-xl font-display font-700 text-surface-900">
                  {lead.name}
                </h2>
                <div className="flex items-center gap-2 mt-1">
                  <Badge className={getStatusColor(lead.status)}>
                    {lead.status}
                  </Badge>
                  <Badge className={getSourceColor(lead.source)}>
                    {lead.source}
                  </Badge>
                </div>
              </div>
            </div>

            <div className="space-y-0">
              <DetailRow
                icon={<Mail className="w-4 h-4" />}
                label="Email"
                value={
                  <a
                    href={`mailto:${lead.email}`}
                    className="text-brand-600 hover:text-brand-700 transition-colors"
                  >
                    {lead.email}
                  </a>
                }
              />
              <DetailRow
                icon={<User className="w-4 h-4" />}
                label="Created By"
                value={lead.createdBy?.name ?? 'Unknown'}
              />
              <DetailRow
                icon={<Calendar className="w-4 h-4" />}
                label="Created At"
                value={formatDateTime(lead.createdAt)}
              />
              <DetailRow
                icon={<Clock className="w-4 h-4" />}
                label="Last Updated"
                value={formatDateTime(lead.updatedAt)}
              />
            </div>
          </Card>

          {lead.notes && (
            <Card className="p-6">
              <div className="flex items-center gap-2 mb-4">
                <FileText className="w-4 h-4 text-surface-500" />
                <h3 className="text-sm font-semibold text-surface-800">Notes</h3>
              </div>
              <p className="text-sm text-surface-600 leading-relaxed whitespace-pre-wrap">
                {lead.notes}
              </p>
            </Card>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-4">
          <Card className="p-5">
            <h3 className="text-xs font-semibold text-surface-500 uppercase tracking-wider mb-4">
              Quick Actions
            </h3>
            <div className="space-y-2">
              <Link to={`/leads/${id}/edit`} className="block">
                <Button
                  variant="secondary"
                  className="w-full justify-start"
                  leftIcon={<Pencil className="w-4 h-4" />}
                >
                  Edit Lead
                </Button>
              </Link>
              <a href={`mailto:${lead.email}`} className="block">
                <Button
                  variant="secondary"
                  className="w-full justify-start"
                  leftIcon={<Mail className="w-4 h-4" />}
                >
                  Send Email
                </Button>
              </a>
              <Button
                variant="ghost"
                className="w-full justify-start text-red-500 hover:text-red-600 hover:bg-red-50"
                leftIcon={<Trash2 className="w-4 h-4" />}
                onClick={() => setShowDeleteDialog(true)}
              >
                Delete Lead
              </Button>
            </div>
          </Card>

          <Card className="p-5">
            <h3 className="text-xs font-semibold text-surface-500 uppercase tracking-wider mb-4">
              Lead ID
            </h3>
            <p className="text-xs font-mono text-surface-500 break-all bg-surface-50 p-2 rounded-lg">
              {lead._id}
            </p>
          </Card>
        </div>
      </div>

      <ConfirmDialog
        isOpen={showDeleteDialog}
        title="Delete Lead"
        message={`Are you sure you want to delete "${lead.name}"? This action cannot be undone.`}
        confirmLabel="Delete Lead"
        onConfirm={handleDelete}
        onCancel={() => setShowDeleteDialog(false)}
        isLoading={deleteMutation.isPending}
      />
    </div>
  );
};

export default LeadDetailPage;
