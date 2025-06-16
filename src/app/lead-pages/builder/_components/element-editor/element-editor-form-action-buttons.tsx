import { Button } from '@/components/ui/button';
import React from 'react';

interface Props {
  onCancel: () => void;
  onSave: () => void;
}

const ElementEditorFormActionButtons: React.FC<Props> = ({ onCancel, onSave }) => {
  return (
    <div className="flex flex-row justify-end gap-x-4 mt-8">
      <Button variant="outline" size="lg" onClick={onCancel} className="gap-2 font-medium rounded-none">
        <span className="hidden sm:inline ">Cancel</span>
      </Button>
      {/* Just closing form on save, No explicit save needed — changes are auto-synced via useEffect */}
      <Button form="lead-form" onClick={onSave} size="lg" className="gap-2 font-medium px-4 rounded-none">
        Save Changes
      </Button>
    </div>
  );
};

export default ElementEditorFormActionButtons;
