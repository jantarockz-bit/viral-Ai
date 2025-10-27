import React from 'react';
import { CloseIcon } from './icons';

interface ImageUploaderProps {
  userImage: string | null;
  setUserImage: (image: string | null) => void;
  isLoading: boolean;
  uploadError: string | null;
  setUploadError: (error: string | null) => void;
}

const MAX_FILE_SIZE_MB = 5;
const MAX_FILE_SIZE_BYTES = MAX_FILE_SIZE_MB * 1024 * 1024;

export const ImageUploader: React.FC<ImageUploaderProps> = ({ userImage, setUserImage, isLoading, uploadError, setUploadError }) => {
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setUploadError(null); // Clear previous errors
    const file = event.target.files?.[0];
    if (file) {
      if (file.size > MAX_FILE_SIZE_BYTES) {
        setUploadError(`फ़ाइल बहुत बड़ी है। अधिकतम आकार ${MAX_FILE_SIZE_MB}MB है।`);
        if (fileInputRef.current) fileInputRef.current.value = '';
        return;
      }

      const reader = new FileReader();
      reader.onloadend = () => {
        setUserImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRemoveImage = (e: React.MouseEvent) => {
    e.stopPropagation();
    setUserImage(null);
    setUploadError(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div>
      <label className="block text-sm font-medium text-gray-400 mb-2 ml-1">थंबनेल के लिए क्रिएटर का फोटो (वैकल्पिक)</label>
      <div
        onClick={() => !isLoading && fileInputRef.current?.click()}
        className={`relative flex items-center justify-center w-full h-32 p-4 bg-gray-900 border-2 border-dashed ${uploadError ? 'border-red-500/80' : 'border-yellow-500/50'} rounded-lg text-gray-400 
          ${!isLoading && 'cursor-pointer hover:border-yellow-400 hover:text-yellow-300'} 
          transition-all duration-300`}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept="image/png, image/jpeg, image/webp"
          className="hidden"
          onChange={handleFileChange}
          disabled={isLoading}
        />
        {!userImage && (
          <div className="text-center">
            {uploadError ? (
                <p className="text-red-400 font-semibold">{uploadError}</p>
            ) : (
                <>
                    <svg className="mx-auto h-8 w-8" stroke="currentColor" fill="none" viewBox="0 0 48 48" aria-hidden="true">
                    <path d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"></path>
                    </svg>
                    <p className="mt-2 text-sm">फोटो अपलोड करने के लिए क्लिक करें</p>
                    <p className="text-xs text-gray-500">PNG, JPG, WEBP (अधिकतम ${MAX_FILE_SIZE_MB}MB)</p>
                </>
            )}
          </div>
        )}
        {userImage && (
          <div className="relative w-full h-full">
            <img
              src={userImage}
              alt="User preview"
              className="w-full h-full object-contain rounded-md"
            />
            <button
              onClick={handleRemoveImage}
              className="absolute -top-2 -right-2 p-1 bg-gray-800 rounded-full text-white hover:bg-yellow-600 transition-colors"
              aria-label="फोटो हटाएं"
              disabled={isLoading}
            >
              <CloseIcon className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};