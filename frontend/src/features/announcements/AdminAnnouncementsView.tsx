import React, { useState, useEffect } from "react";
import { AnnouncementService } from "../../services/announcementService.js";
import { StructureService } from "../../services/structureService.js";
import { Announcement } from "../../../../backend/src/modules/announcements/types.js";
import AnnouncementCard from "./components/AnnouncementCard.js";
import AnnouncementForm from "./components/AnnouncementForm.js";
import { Plus, Filter } from "lucide-react";
import { useAuth } from "../../store/authStore.js";
export default function AdminAnnouncementsView() {
  const { user } = useAuth();
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [classes, setClasses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingData, setEditingData] = useState<Announcement | undefined>();
  const [filterCategory, setFilterCategory] = useState("");
  const isTeacher =
    user?.roleCode === "CLASS_TEACHER" || user?.roleCode === "SUBJECT_TEACHER";
  useEffect(() => {
    fetchData();
  }, []);
  const fetchData = async () => {
    try {
      const [annData, clsData] = await Promise.all([
        AnnouncementService.getAnnouncements(),
        StructureService.getClasses(),
      ]);
      setAnnouncements(annData);
      setClasses(clsData);
    } catch (err) {
      console.warn(err);
    } finally {
      setLoading(false);
    }
  };
  const handleCreate = async (data: any) => {
    await AnnouncementService.createAnnouncement(data);
    await fetchData();
  };
  const handleUpdate = async (data: any) => {
    if (editingData) {
      await AnnouncementService.updateAnnouncement(editingData.id, data);
      await fetchData();
    }
  };
  const handleDelete = async (id: string) => {
    if (confirm("Are you sure you want to delete this announcement?")) {
      await AnnouncementService.deleteAnnouncement(id);
      await fetchData();
    }
  };
  const filteredAnnouncements = filterCategory
    ? announcements.filter((a) => a.category === filterCategory)
    : announcements;
  if (loading)
    return <div className="text-white p-6">Loading announcements...</div>;
  return (
    <div className="space-y-6">
      {" "}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        {" "}
        <div>
          {" "}
          <h2 className="text-2xl font-bold text-white">Announcements</h2>{" "}
          <p className="text-slate-400 text-sm mt-1">
            Manage and publish school announcements
          </p>{" "}
        </div>{" "}
        <button
          onClick={() => {
            setEditingData(undefined);
            setShowForm(true);
          }}
          className="flex items-center gap-2 px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg transition-colors font-medium"
        >
          {" "}
          <Plus className="w-5 h-5" /> Create Announcement{" "}
        </button>{" "}
      </div>{" "}
      <div className="flex items-center gap-4 bg-slate-900/50 p-4 rounded-lg border border-slate-700">
        {" "}
        <Filter className="w-5 h-5 text-slate-400" />{" "}
        <select
          value={filterCategory}
          onChange={(e) => setFilterCategory(e.target.value)}
          className="bg-slate-800 border border-slate-700 text-white rounded-lg px-3 py-1.5 focus:ring-2 focus:ring-blue-500 text-sm outline-none"
        >
          {" "}
          <option value="">All Categories</option>{" "}
          <option value="ACADEMIC">Academic</option>{" "}
          <option value="EVENT">Event</option>{" "}
          <option value="HOLIDAY">Holiday</option>{" "}
          <option value="URGENT">Urgent</option>{" "}
          <option value="OTHER">Other</option>{" "}
        </select>{" "}
      </div>{" "}
      <div className="grid gap-4">
        {" "}
        {filteredAnnouncements.length === 0 ? (
          <div className="text-center py-12 bg-slate-900/30 rounded-xl border border-slate-700/50">
            {" "}
            <p className="text-slate-400">No announcements found.</p>{" "}
          </div>
        ) : (
          filteredAnnouncements.map((announcement) => (
            <AnnouncementCard
              key={announcement.id}
              announcement={announcement}
              canManage={true}
              onEdit={(a) => {
                setEditingData(a);
                setShowForm(true);
              }}
              onDelete={handleDelete}
            />
          ))
        )}{" "}
      </div>{" "}
      {showForm && (
        <AnnouncementForm
          initialData={editingData}
          classes={classes}
          isTeacher={isTeacher}
          onClose={() => {
            setShowForm(false);
            setEditingData(undefined);
          }}
          onSubmit={editingData ? handleUpdate : handleCreate}
        />
      )}{" "}
    </div>
  );
}
