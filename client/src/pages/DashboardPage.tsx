import React, { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { useLeads } from '../hooks/useLeads';
import type { LeadFilters as ILeadFilters } from '../hooks/useLeads';
import { useDebounce } from '../hooks/useDebounce';
import { useAuth } from '../hooks/useAuth';
import axios from '../api/axiosInstance';
import toast from 'react-hot-toast';

import { LeadFilters } from '../components/leads/LeadFilters';
import { LeadsTable } from '../components/leads/LeadsTable';
import { LeadForm } from '../components/leads/LeadForm';
import { Modal } from '../components/ui/Modal';
import { Button } from '../components/ui/Button';
import { Download, Plus, Users, UserCheck, UserPlus, UserX } from 'lucide-react';
import type { ILead } from '../types';

export const DashboardPage: React.FC = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [searchParams, setSearchParams] = useSearchParams();
  
  const [searchQuery, setSearchQuery] = useState(searchParams.get('search') || '');
  const debouncedSearch = useDebounce(searchQuery, 500);

  const filters: ILeadFilters = {
    page: parseInt(searchParams.get('page') || '1', 10),
    limit: 10,
    status: searchParams.get('status') || undefined,
    source: searchParams.get('source') || undefined,
    search: debouncedSearch || undefined,
    sort: searchParams.get('sort') || undefined,
  };

  const { leads, isLoading, pagination, refetch } = useLeads(filters);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingLead, setEditingLead] = useState<ILead | undefined>(undefined);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isExporting, setIsExporting] = useState(false);

  // Sync debounced search to URL
  React.useEffect(() => {
    const newParams = new URLSearchParams(searchParams);
    if (debouncedSearch) {
      newParams.set('search', debouncedSearch);
    } else {
      newParams.delete('search');
    }
    setSearchParams(newParams);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedSearch]);

  const handleAddLead = () => {
    setEditingLead(undefined);
    setIsModalOpen(true);
  };

  const handleEditLead = (lead: ILead) => {
    setEditingLead(lead);
    setIsModalOpen(true);
  };

  const handleDeleteLead = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this lead?')) {
      try {
        await axios.delete(`/leads/${id}`);
        toast.success('Lead deleted successfully');
        queryClient.invalidateQueries({ queryKey: ['leads'] });
      } catch (error: any) {
        toast.error(error.response?.data?.message || 'Failed to delete lead');
      }
    }
  };

  const handleSubmitLead = async (data: any) => {
    setIsSubmitting(true);
    try {
      if (editingLead) {
        await axios.put(`/leads/${editingLead._id}`, data);
        toast.success('Lead updated successfully');
      } else {
        await axios.post('/leads', data);
        toast.success('Lead created successfully');
      }
      setIsModalOpen(false);
      queryClient.invalidateQueries({ queryKey: ['leads'] });
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to save lead');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleExportCSV = async () => {
    setIsExporting(true);
    try {
      const response = await axios.get('/leads/export/csv', { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'leads.csv');
      document.body.appendChild(link);
      link.click();
      link.remove();
      toast.success('Export downloaded');
    } catch (error: any) {
      toast.error('Failed to export CSV');
    } finally {
      setIsExporting(false);
    }
  };

  const stats = [
    { name: 'Total Leads', value: pagination.total || 0, icon: Users, color: 'text-blue-600 bg-blue-100 dark:bg-blue-900/30 dark:text-blue-400' },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 transition-colors">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Leads Dashboard</h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1 text-sm">Manage and track your leads efficiently.</p>
        </div>
        <div className="flex gap-3">
          {user?.role === 'admin' && (
            <Button variant="secondary" onClick={handleExportCSV} isLoading={isExporting} className="gap-2">
              <Download className="h-4 w-4" />
              <span className="hidden sm:inline">Export CSV</span>
            </Button>
          )}
          <Button onClick={handleAddLead} className="gap-2">
            <Plus className="h-4 w-4" />
            <span>Add Lead</span>
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        {stats.map((stat) => (
          <div key={stat.name} className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border border-gray-100 dark:border-gray-700 flex items-center gap-4">
            <div className={`p-3 rounded-lg ${stat.color}`}>
              <stat.icon className="h-6 w-6" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500 dark:text-gray-400">{stat.name}</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{stat.value}</p>
            </div>
          </div>
        ))}
      </div>

      <LeadFilters searchQuery={searchQuery} setSearchQuery={setSearchQuery} />

      <LeadsTable
        leads={leads}
        isLoading={isLoading}
        onEdit={handleEditLead}
        onDelete={handleDeleteLead}
        pagination={{
          page: pagination.page,
          totalPages: pagination.totalPages,
          setPage: (page) => {
            const newParams = new URLSearchParams(searchParams);
            newParams.set('page', page.toString());
            setSearchParams(newParams);
          },
        }}
      />

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingLead ? 'Edit Lead' : 'Add New Lead'}
      >
        <LeadForm
          initialData={editingLead}
          onSubmit={handleSubmitLead}
          isLoading={isSubmitting}
          onCancel={() => setIsModalOpen(false)}
        />
      </Modal>
    </div>
  );
};
