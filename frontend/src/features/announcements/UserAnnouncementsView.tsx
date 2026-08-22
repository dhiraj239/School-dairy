import React, { useState, useEffect } from "react";
import { AnnouncementService } from "../../services/announcementService.js";
import { Announcement } from "../../../../backend/src/modules/announcements/types.js";
import AnnouncementCard from "./components/AnnouncementCard.js";
import { Filter } from "lucide-react";
import { WorkbenchSkeleton } from "../../../../src/components/ui/WorkbenchSkeleton.js";

export default function UserAnnouncementsView() {
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [readStatuses, setReadStatuses] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);
  const [filterCategory, setFilterCategory] = useState("");
  useEffect(() => {
    fetchData();
  }, []);
  const fetchData = async () => {
    try {
      const [annData, readIds] = await Promise.all([
        AnnouncementService.getAnnouncements(),
        AnnouncementService.getReadStatuses(),
      ]);
      setAnnouncements(annData);
      setReadStatuses(new Set(readIds));
    } catch (err) {
      console.warn(err);
    } finally {
      setLoading(false);
    }
  };
  const handleMarkAsRead = async (id: string) => {
    try {
      await AnnouncementService.markAsRead(id);
      setReadStatuses((prev) => new Set(prev).add(id));
    } catch (err) {
      console.warn(err);
    }
  };
  const filteredAnnouncements = filterCategory
    ? announcements.filter((a) => a.category === filterCategory)
    : announcements;

  if (loading) return <WorkbenchSkeleton />;

  return (
    <div className="space-y-6">
      {" "}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        {" "}
        <div>
          {" "}
          <h2 className="text-2xl font-bold text-white">Announcements</h2>{" "}
          <p className="text-slate-400 text-sm mt-1">
            View school and class announcements
          </p>{" "}
        </div>{" "}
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
              canManage={false}
              isRead={readStatuses.has(announcement.id)}
              onMarkAsRead={handleMarkAsRead}
            />
          ))
        )}{" "}
      </div>{" "}
    </div>
  );
}
