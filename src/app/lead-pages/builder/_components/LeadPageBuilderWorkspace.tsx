'use client';

import { useCallback } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';

import { LeadPageFormSchema } from './schema';

import LeadPageBuilderHeader from './LeadPageBuilderPageHeader';

interface Props {
  isEditMode?: boolean;
}

const LeadPageBuilderWorkspace: React.FC<Props> = ({ isEditMode = false }) => {
  const form = useForm<z.infer<typeof LeadPageFormSchema>>({
    resolver: zodResolver(LeadPageFormSchema),
  });

  const handlePreviewClick = useCallback(() => {
    console.log('Preview clicked');
  }, []);

  const submitLeadPageFormData = useCallback(() => {
    console.log('Lead Page Form submitted');
  }, []);

  const handleLeadPageFormSubmission = form.handleSubmit(submitLeadPageFormData);

  return (
    <div>
      <LeadPageBuilderHeader
        handlePreviewClick={handlePreviewClick}
        onSaveOrUpdateForm={handleLeadPageFormSubmission}
        creatingPage={false}
        updatingPage={false}
        editMode={isEditMode}
      />
      
    </div>
  );
};

export default LeadPageBuilderWorkspace;
