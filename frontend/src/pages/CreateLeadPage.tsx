import React from 'react';
import { useNavigate } from 'react-router-dom';
import { PageHeader } from '../components/layout/Sidebar';
import { LeadForm } from '../components/leads/LeadForm';
import { useCreateLead } from '../hooks/useLeads';
import { CreateLeadInput } from '../types';
import { Card } from '../components/ui';

const CreateLeadPage: React.FC = () => {
  const navigate = useNavigate();
  const createLead = useCreateLead();

  const handleSubmit = (data: CreateLeadInput) => {
    createLead.mutate(data, {
      onSuccess: () => {
        navigate('/leads');
      },
    });
  };

  return (
    <div className="animate-fade-in">
      <PageHeader
        title="Create Lead"
        subtitle="Add a new lead to your pipeline"
        breadcrumbs={[
          { label: 'Dashboard', path: '/dashboard' },
          { label: 'Leads', path: '/leads' },
          { label: 'Create Lead' },
        ]}
      />

      <div className="max-w-2xl">
        <Card className="p-6">
          <LeadForm
            onSubmit={handleSubmit}
            isLoading={createLead.isPending}
            submitLabel="Create Lead"
            onCancel={() => navigate('/leads')}
          />
        </Card>
      </div>
    </div>
  );
};

export default CreateLeadPage;
