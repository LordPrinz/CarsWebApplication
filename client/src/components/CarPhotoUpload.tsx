import { useState, type ChangeEvent, type SubmitEvent } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { queryKeys } from '../queries/queryKeys';
import { carService } from '../services/carService';
import { errorMessage } from '../services/http';

export default function CarPhotoUpload({ carId }: { carId: string }) {
  const queryClient = useQueryClient();
  const [file, setFile] = useState<File | null>(null);
  // Zmiana klucza czyści pole pliku po udanym wysłaniu.
  const [inputKey, setInputKey] = useState(0);

  const uploadMutation = useMutation({
    mutationFn: (selected: File) => carService.uploadImage(carId, selected),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.car(carId) });
      setFile(null);
      setInputKey((key) => key + 1);
    },
  });

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    setFile(event.target.files?.[0] ?? null);
    uploadMutation.reset();
  }

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (file) uploadMutation.mutate(file);
  }

  return (
    <form className="card card-body mb-4" onSubmit={handleSubmit}>
      <h2 className="h5">Dodaj zdjęcie</h2>
      <input
        key={inputKey}
        className="form-control"
        type="file"
        accept="image/jpeg,image/png,image/webp"
        aria-label="Plik zdjęcia"
        onChange={handleFileChange}
      />
      <button
        type="submit"
        className="btn btn-primary mt-3 align-self-start"
        disabled={!file || uploadMutation.isPending}
      >
        {uploadMutation.isPending ? 'Wysyłanie…' : 'Wyślij zdjęcie'}
      </button>
      {uploadMutation.isError && (
        <p className="text-danger mt-2 mb-0" role="alert">
          Nie udało się wysłać zdjęcia. {errorMessage(uploadMutation.error)}
        </p>
      )}
    </form>
  );
}
