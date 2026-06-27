import { useEffect, useState } from 'react';
import { useLanguage } from '../../context/LanguageContext';
import { Modal } from '../ui/Modal';
import { Input } from '../ui/Input';
import { Button } from '../ui/Button';
import { ErrorAlert } from '../ui/ErrorAlert';

interface CategoryFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  initialName?: string;
  isSaving: boolean;
  error: string | null;
  onSubmit: (name: string) => void;
  onDismissError: () => void;
}

export function CategoryFormModal({
  isOpen,
  onClose,
  title,
  initialName = '',
  isSaving,
  error,
  onSubmit,
  onDismissError,
}: CategoryFormModalProps) {
  const { t } = useLanguage();
  const [name, setName] = useState(initialName);

  useEffect(() => {
    if (isOpen) setName(initialName);
  }, [isOpen, initialName]);

  function handleSubmit(e: React.FormEvent): void {
    e.preventDefault();
    onSubmit(name);
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          label={t('categoryNameInputLabel')}
          value={name}
          onChange={(e) => setName(e.target.value)}
          minLength={2}
          maxLength={50}
          required
        />

        {error && <ErrorAlert message={error} onDismiss={onDismissError} />}

        <div className="flex gap-3">
          <Button type="submit" variant="primary" fullWidth isLoading={isSaving}>
            {t('saveButton')}
          </Button>
          <Button type="button" variant="secondary" onClick={onClose}>
            {t('cancelButton')}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
