"use client";

import { useSession, signIn, signOut } from "next-auth/react";
import { useState, useEffect } from "react";
import { UploadCloud, File, Film, LogOut, Loader2, Download, LayoutGrid, Share2, ImageIcon, Trash2, Eye } from "lucide-react";
import Swal from 'sweetalert2';

export default function DriveDashboard() {
  const { data: session, status } = useSession();
  const [files, setFiles] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [category, setCategory] = useState("all");

  useEffect(() => { if (status === "authenticated") fetchFiles(); }, [status]);

  const fetchFiles = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/files");
      const data = await res.json();
      setFiles(data);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  const handleUpload = async (e: any) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setLoading(true);
    const formData = new FormData();
    formData.append("file", file);
    const res = await fetch("/api/upload", { method: "POST", body: formData });
    if (res.ok) {
        Swal.fire({ icon: 'success', title: 'Success!', text: 'File uploaded!', timer: 1500 });
        fetchFiles();
    } else {
        Swal.fire({ icon: 'error', title: 'Error', text: 'Upload failed!' });
    }
    setLoading(false);
  };

  const handleDelete = async (fileName: string) => {
    const result = await Swal.fire({ title: 'Are you sure?', icon: 'warning', showCancelButton: true, confirmButtonText: 'Yes, delete it!' });
    if (result.isConfirmed) {
      await fetch(`/api/delete?key=${fileName}`, { method: 'DELETE' });
      fetchFiles();
      Swal.fire('Deleted!', 'File removed.', 'success');
    }
  };

  // Download logic with Pre-signed URL
  const handleDownload = async (fileName: string) => {
    const res = await fetch(`/api/download?key=${fileName}`);
    const data = await res.json();
    const link = document.createElement('a');
    link.href = data.url;
    link.setAttribute('download', fileName.split('/').pop() || 'file');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleShare = async (file: any) => {
    if (navigator.share) await navigator.share({ title: file.name, url: file.url });
    else { navigator.clipboard.writeText(file.url); Swal.fire('Copied!', 'Link copied!', 'success'); }
  };

  const filteredFiles = category === "all" ? files : files.filter((f: any) => {
    if (category === "image") return f.name.match(/\.(jpeg|jpg|png)$/i);
    if (category === "video") return f.name.match(/\.(mp4|webm)$/i);
    if (category === "pdf") return f.name.match(/\.pdf$/i);
    return true;
  });

  if (status === "loading") return <div className="min-h-screen flex items-center justify-center"><Loader2 className="animate-spin w-12 h-12 text-blue-600" /></div>;

  if (status === "unauthenticated") {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100 p-4">
        <div className="bg-white p-10 rounded-3xl shadow-xl text-center max-w-md w-full">
          <UploadCloud className="w-16 h-16 text-blue-600 mx-auto mb-6" />
          <h1 className="text-3xl font-bold mb-8">HAZU Storage</h1>
          <button onClick={() => signIn("google", { callbackUrl: window.location.origin })} className="w-full bg-blue-600 text-white py-3 rounded-xl font-bold flex items-center justify-center gap-3">
             <img src="https://www.svgrepo.com/show/475656/google-color.svg" className="w-5 h-5 bg-white rounded-full p-0.5" /> Sign in with Google
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex bg-gray-50">
      <div className="w-64 bg-white border-r p-6 hidden md:flex flex-col justify-between">
         <div>
            <div className="flex items-center gap-3 mb-10"><LayoutGrid className="text-blue-600" size={28} /><h2 className="text-xl font-bold">Drive UI</h2></div>
            <nav className="space-y-2">
            <button onClick={() => setCategory("all")} className="w-full flex items-center gap-3 px-4 py-3 bg-blue-50 text-blue-700 rounded-xl font-bold"><UploadCloud size={20}/> All Files</button>
            <button onClick={() => setCategory("image")} className="w-full flex items-center gap-3 px-4 py-3 hover:bg-gray-50 rounded-xl font-medium"><ImageIcon size={20}/> Images</button>
            <button onClick={() => setCategory("video")} className="w-full flex items-center gap-3 px-4 py-3 hover:bg-gray-50 rounded-xl font-medium"><Film size={20}/> Videos</button>
            <button onClick={() => setCategory("pdf")} className="w-full flex items-center gap-3 px-4 py-3 hover:bg-gray-50 rounded-xl font-medium"><File size={20}/> PDFs</button>
            </nav>
         </div>
         <div className="pt-6 border-t">
            <div className="mb-4 bg-gray-50 p-3 rounded-xl border">
                <p className="text-sm font-bold truncate">{session?.user?.name}</p>
                <p className="text-xs text-gray-500 truncate">{session?.user?.email}</p>
            </div>
            <button onClick={() => signOut({ callbackUrl: "/" })} className="w-full flex items-center justify-center gap-2 text-red-600 font-bold"><LogOut size={16}/> Logout</button>
         </div>
      </div>

      <div className="flex-1 p-8">
        <div className="flex justify-between items-center mb-8 bg-white p-6 rounded-2xl shadow-sm border">
          <h1 className="text-2xl font-bold">My Storage</h1>
          <label className="cursor-pointer bg-blue-600 text-white px-6 py-3 rounded-xl font-bold flex items-center gap-2">
             <UploadCloud size={20}/> {loading ? "Uploading..." : "New File"}
             <input type="file" className="hidden" onChange={handleUpload} disabled={loading} />
          </label>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border overflow-hidden">
          {filteredFiles.map((file, idx) => (
            <div key={idx} className="flex items-center p-4 border-b hover:bg-gray-50 gap-4">
              <File className="text-blue-500" size={24}/>
              <div className="flex-1 cursor-pointer" onClick={() => window.open(file.url, "_blank")}>
                <p className="font-medium text-gray-800">{file.name.split('/').pop()}</p>
              </div>
              <div className="flex gap-1">
                <button onClick={() => window.open(file.url, "_blank")} className="p-2 hover:bg-gray-200 rounded-full"><Eye size={18}/></button>
                <button onClick={() => handleDownload(file.name)} className="p-2 hover:bg-gray-200 rounded-full"><Download size={18}/></button>
                <button onClick={() => handleShare(file)} className="p-2 hover:bg-gray-200 rounded-full"><Share2 size={18}/></button>
                <button onClick={() => handleDelete(file.name)} className="p-2 hover:bg-red-50 text-red-500 rounded-full"><Trash2 size={18}/></button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}