import React from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { PageHeader } from '../components/layout/Sidebar';
import { LeadForm } from '../components/leads/LeadForm';
import { useLead, useUpdateLead } from '../hooks/useLeads';
import { CreateLeadInput } from '../types';
import { Card, Spinner } from '../components/ui';

const EditLeadPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data, isLoading } = useLead(id ?? '');
  const updateLead = useUpdateLead();

  const lead = data?.data?.lead;

  const handleSubmit = (input: CreateLeadInput) => {
    if (!id) return;
    updateLead.mutate(
      { id, input },
      { onSuccess: () => navigate(`/leads/${id}`) }
    );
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
      <div className="text-center py-20 text-surface-500">Lead not found.</div>
    );
  }

  return (
    <div className="animate-fade-in">
      <PageHeader
        title="Edit Lead"
        subtitle={`Editing details for ${lead.name}`}
        breadcrumbs={[
          { label: 'Dashboard', path: '/dashboard' },
          { label: 'Leads', path: '/leads' },
          { label: lead.name, path: `/leads/${id}` },
          { label: 'Edit' },
        ]}
      />

      <div className="max-w-2xl">
        <Card className="p-6">
          <LeadForm
            defaultValues={lead}
            onSubmit={handleSubmit}
            isLoading={updateLead.isPending}
            submitLabel="Save Changes"
            onCancel={() => navigate(`/leads/${id}`)}
          />
        </Card>
      </div>
    </div>
  );
};

export default EditLeadPage;
