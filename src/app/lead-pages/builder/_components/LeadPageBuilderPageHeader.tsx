import React from 'react';
import { Button } from '@/components/ui/button';
import { Eye } from 'lucide-react';

interface Props {
  handlePreviewClick: () => void;
  onSaveOrUpdateForm: () => void;
  creatingPage: boolean;
  updatingPage: boolean;
  editMode?: boolean;
}

const LeadPageBuilderHeader: React.FC<Props> = ({
  handlePreviewClick,
  onSaveOrUpdateForm,
  creatingPage,
  updatingPage,
  editMode = false,
}) => {
  return (
    <div className="flex items-center justify-between mb-8">
      <div>
        <h1 className="text-3xl font-bold">Lead Page Builder</h1>
        <p className="text-muted-foreground">Create and customize your lead capture page</p>
      </div>
      <div className="flex items-center gap-3">
        <Button variant="outline" onClick={handlePreviewClick} className="flex items-center gap-2">
          <Eye className="w-4 h-4" />
          Preview Page
        </Button>
        <Button form="lead-form" onClick={onSaveOrUpdateForm} loading={creatingPage ?? updatingPage}>
          {editMode ? 'Update Page' : 'Save Page'}
        </Button>
      </div>
    </div>
  );
};

export default LeadPageBuilderHeader;
