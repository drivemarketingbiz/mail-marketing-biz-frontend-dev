import React, { useRef } from "react";
import { Button } from "@/components/ui/button";
import { Upload, Image, X, AlertCircle, Plus } from "lucide-react";
import { ProductPhotos, ProductPhoto } from "./content-social-proof-types";

interface PhotosFormStepProps {
	formData: ProductPhotos;
	onPhotosChange: (
		field: keyof ProductPhotos,
		value: ProductPhoto[] | boolean
	) => void;
	onAddPhoto: (photo: ProductPhoto) => void;
	onRemovePhoto: (photoId: string) => void;
}

const PhotosFormStep: React.FC<PhotosFormStepProps> = ({
	formData,
	onPhotosChange,
	onAddPhoto,
	onRemovePhoto,
}) => {
	const fileInputRef = useRef<HTMLInputElement>(null);

	const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
		const files = Array.from(event.target.files || []);

		files.forEach((file) => {
			// Check file type
			if (!file.type.startsWith("image/")) {
				alert(`${file.name} is not an image file`);
				return;
			}

			// Check file size (max 10MB per image)
			if (file.size > 10 * 1024 * 1024) {
				alert(`${file.name} is too large. Please keep images under 10MB`);
				return;
			}

			// Check if we already have 8 photos (max limit)
			if (formData.photos.length >= 8) {
				alert("Maximum 8 photos allowed");
				return;
			}

			const photo: ProductPhoto = {
				file: file,
				url: URL.createObjectURL(file),
				id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
			};

			onAddPhoto(photo);
			onPhotosChange("hasPhotos", true);
		});

		// Reset the input
		if (fileInputRef.current) {
			fileInputRef.current.value = "";
		}
	};

	const handleUploadClick = () => {
		fileInputRef.current?.click();
	};

	const handleRemovePhoto = (photoId: string) => {
		const photo = formData.photos.find((p) => p.id === photoId);
		if (photo && photo.url.startsWith("blob:")) {
			URL.revokeObjectURL(photo.url);
		}
		onRemovePhoto(photoId);
	};

	const handleNoPhotos = () => {
		// Clean up all existing photo URLs
		formData.photos.forEach((photo) => {
			if (photo.url.startsWith("blob:")) {
				URL.revokeObjectURL(photo.url);
			}
		});
		onPhotosChange("hasPhotos", false);
		onPhotosChange("photos", []);
	};

	return (
		<div className="space-y-6 w-full max-w-2xl mx-auto">
			{formData.hasPhotos === false ? (
				<div className="space-y-4">
					<div className="bg-muted/30 border border-dashed border-primary/20 rounded-xl p-6 text-center">
						<Image className="w-8 h-8 text-primary mx-auto mb-3" />
						<h3 className="text-lg font-semibold text-foreground mb-2">
							No photos to share yet? That's okay!
						</h3>
						<p className="text-muted-foreground text-sm leading-relaxed">
							You can always add photos later. We'll help you create compelling
							content even without images initially.
						</p>
					</div>

					<Button
						variant="ghost"
						onClick={() => onPhotosChange("hasPhotos", true)}
						className="w-full text-sm text-primary hover:text-primary/80"
					>
						Actually, I do have photos to upload
					</Button>
				</div>
			) : (
				<div className="space-y-6">
					{/* Upload Area */}
					<div
						className="border-2 border-dashed border-primary/30 rounded-xl p-6 text-center hover:border-primary/50 hover:bg-primary/5 transition-all duration-200 cursor-pointer"
						onClick={handleUploadClick}
					>
						<Upload className="w-10 h-10 text-primary mx-auto mb-3" />
						<h3 className="text-lg font-semibold text-foreground mb-2">
							{formData.photos.length === 0
								? "Upload your photos"
								: "Add more photos"}
						</h3>
						<p className="text-muted-foreground text-sm mb-3">
							Drag and drop your photos here, or click to browse
						</p>
						<p className="text-xs text-muted-foreground">
							Supports PNG, JPG • Max 10MB per image • Up to 8 photos
						</p>
					</div>

					{/* Photo Grid */}
					{formData.photos.length > 0 && (
						<div className="space-y-4">
							<div className="flex items-center justify-between">
								<h3 className="text-sm font-medium text-foreground">
									Your Photos ({formData.photos.length}/8)
								</h3>
								<Button
									variant="outline"
									size="sm"
									onClick={handleUploadClick}
									disabled={formData.photos.length >= 8}
									className="text-xs"
								>
									<Plus className="w-3 h-3 mr-1" />
									Add More
								</Button>
							</div>

							<div className="grid grid-cols-2 sm:grid-cols-3 gap-3 max-h-80 overflow-y-auto pr-2">
								{formData.photos.map((photo) => (
									<div key={photo.id} className="relative group">
										<div className="aspect-square bg-muted rounded-lg overflow-hidden border">
											<img
												src={photo.url}
												alt={`Product photo ${photo.id}`}
												className="w-full h-full object-cover"
											/>
										</div>
										<Button
											variant="destructive"
											size="sm"
											onClick={() => handleRemovePhoto(photo.id)}
											className="absolute -top-2 -right-2 h-6 w-6 rounded-full p-0 opacity-0 group-hover:opacity-100 transition-opacity"
										>
											<X className="w-3 h-3" />
										</Button>
										<div className="mt-1 text-xs text-muted-foreground text-center truncate">
											{photo.file.name}
										</div>
									</div>
								))}
							</div>
						</div>
					)}

					{/* Actions */}
					<div className="flex justify-between items-center">
						{formData.photos.length > 0 ? (
							<Button
								variant="ghost"
								onClick={handleNoPhotos}
								className="text-sm text-muted-foreground hover:text-foreground"
							>
								Remove all photos
							</Button>
						) : (
							<Button
								variant="outline"
								onClick={handleNoPhotos}
								className="text-sm border-dashed border-primary/30 hover:border-primary/50 hover:bg-primary/5 w-full"
							>
								<AlertCircle className="w-4 h-4 mr-2" />I don't have photos yet
							</Button>
						)}
					</div>
				</div>
			)}

			<input
				ref={fileInputRef}
				type="file"
				accept="image/*"
				multiple
				onChange={handleFileSelect}
				className="hidden"
			/>
		</div>
	);
};

export default PhotosFormStep;
