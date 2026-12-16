import { useState } from 'react';
import { useAuth } from '@/_core/hooks/useAuth';
import { trpc } from '@/lib/trpc';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Upload, Trash2, FileText, Image as ImageIcon, File } from 'lucide-react';
import { toast } from 'sonner';
import { EmptyState } from '@/shared/ui/EmptyState';
import { SectionHeader } from '@/shared/ui/SectionHeader';

export default function AdminDashboard() {
  const { user, loading } = useAuth();
  const [familyMemberName, setFamilyMemberName] = useState('');
  const [description, setDescription] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [fileType, setFileType] = useState<'image' | 'document' | 'text'>('image');
  const [uploading, setUploading] = useState(false);

  const uploadMutation = trpc.files.uploadFile.useMutation();
  const filesQuery = trpc.files.getAllFiles.useQuery(undefined, {
    enabled: user?.role === 'admin',
  });
  const deleteMutation = trpc.files.deleteFile.useMutation();

  if (loading) {
    return (
      <div className="py-10 text-sm text-muted-foreground">Loading…</div>
    );
  }

  if (!user || user.role !== 'admin') {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Access denied</CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-muted-foreground">
          You need admin privileges to access this dashboard.
        </CardContent>
      </Card>
    );
  }

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files?.[0]) {
      setSelectedFile(e.target.files[0]);
    }
  };

  const handleUpload = async () => {
    if (!selectedFile || !familyMemberName) {
      toast.error('Please select a file and enter a family member name');
      return;
    }

    setUploading(true);
    try {
      const reader = new FileReader();
      reader.onload = async (e) => {
        const base64 = (e.target?.result as string).split(',')[1];
        await uploadMutation.mutateAsync({
          familyMemberName,
          fileName: selectedFile.name,
          fileType,
          mimeType: selectedFile.type,
          fileData: base64,
          description,
        });
        
        toast.success('File uploaded successfully');
        setSelectedFile(null);
        setFamilyMemberName('');
        setDescription('');
        filesQuery.refetch();
      };
      reader.readAsDataURL(selectedFile);
    } catch (error) {
      toast.error('Failed to upload file');
      console.error(error);
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (fileId: number) => {
    try {
      await deleteMutation.mutateAsync({ fileId });
      toast.success('File deleted successfully');
      filesQuery.refetch();
    } catch (error) {
      toast.error('Failed to delete file');
      console.error(error);
    }
  };

  const getFileIcon = (fileType: string) => {
    if (fileType === 'image') return <ImageIcon className="w-4 h-4" />;
    if (fileType === 'document') return <FileText className="w-4 h-4" />;
    return <File className="w-4 h-4" />;
  };

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Admin"
        subtitle="Manage uploaded media and files."
      />

      {/* Upload Section */}
      <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Upload className="w-5 h-5" />
              <span>Upload File</span>
            </CardTitle>
            <CardDescription>
              Upload images, documents, or text files for family members
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-2">Family Member Name</label>
                <Input
                  placeholder="e.g., Amitabh Bachchan"
                  value={familyMemberName}
                  onChange={(e) => setFamilyMemberName(e.target.value)}
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">File Type</label>
                <select
                  value={fileType}
                  onChange={(e) => setFileType(e.target.value as 'image' | 'document' | 'text')}
                  className="w-full px-3 py-2 border rounded-md bg-background"
                >
                  <option value="image">Image</option>
                  <option value="document">Document</option>
                  <option value="text">Text</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">File</label>
              <input
                type="file"
                onChange={handleFileSelect}
                className="w-full px-3 py-2 border rounded-md bg-background file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-secondary file:text-secondary-foreground hover:file:bg-secondary/80"
              />
              {selectedFile && (
                <p className="text-sm text-muted-foreground mt-2">Selected: {selectedFile.name}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Description (Optional)</label>
              <textarea
                placeholder="Add notes or description about this file..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full px-3 py-2 border rounded-md bg-background resize-none"
                rows={3}
              />
            </div>

            <Button
              onClick={handleUpload}
              disabled={uploading || !selectedFile || !familyMemberName}
              className="w-full"
            >
              {uploading ? 'Uploading...' : 'Upload File'}
            </Button>
          </CardContent>
        </Card>

      {/* Files List */}
      <Card>
          <CardHeader>
            <CardTitle>Uploaded Files</CardTitle>
            <CardDescription>
              Total files: {filesQuery.data?.length || 0}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {filesQuery.isLoading ? (
              <p className="text-muted-foreground">Loading files...</p>
            ) : filesQuery.data && filesQuery.data.length > 0 ? (
              <div className="space-y-2 max-h-96 overflow-y-auto">
                {filesQuery.data.map((file) => (
                  <div
                    key={file.id}
                    className="flex items-center justify-between p-3 border rounded-lg"
                  >
                    <div className="flex items-center space-x-3 flex-1">
                      {getFileIcon(file.fileType)}
                      <div className="flex-1 min-w-0">
                        <p className="font-medium truncate">{file.fileName}</p>
                        <p className="text-sm text-muted-foreground">
                          {file.familyMemberName} • {new Date(file.uploadedAt).toLocaleDateString()}
                        </p>
                        {file.description && (
                          <p className="text-xs text-muted-foreground mt-1">{file.description}</p>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Badge variant="secondary" className="text-xs capitalize">
                        {file.fileType}
                      </Badge>
                      <Button
                        onClick={() => handleDelete(file.id)}
                        variant="ghost"
                        size="sm"
                        className="text-red-600 hover:text-red-700"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <EmptyState
                title="No files uploaded yet"
                description="Upload images, documents, or text files to build richer profiles."
              />
            )}
          </CardContent>
        </Card>
    </div>
  );
}
