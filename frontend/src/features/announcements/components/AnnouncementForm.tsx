import React, { useState, useEffect } from "react";
import {
  Announcement,
  CreateAnnouncementDTO,
  UpdateAnnouncementDTO,
  AnnouncementScope,
  AnnouncementCategory,
  AnnouncementPriority,
  TargetRole,
} from "../../../../../backend/src/modules/announcements/types.js";
import { X } from "lucide-react";
interface AnnouncementFormProps {
  initialData?: Announcement;
  onSubmit: (data: any) => Promise<void>;
  onClose: () => void;
  classes: any[];
  isTeacher: boolean;
}
export default function AnnouncementForm({
  initialData,
  onSubmit,
  onClose,
  classes,
  isTeacher,
}: AnnouncementFormProps) {
  const [formData, setFormData] = useState<Partial<CreateAnnouncementDTO>>({
    title: "",
    content: "",
    scope: isTeacher ? "CLASS" : "SCHOOL",
    category: "ACADEMIC",
    priority: "MEDIUM",
    startDate: new Date().toISOString().split("T")[0],
    targetClassIds: [],
    targetRoles: [],
  });
  const [loading, setLoading] = useState(false);
  useEffect(() => {
    if (initialData) {
      setFormData({
        title: initialData.title,
        content: initialData.content,
        scope: initialData.scope,
        category: initialData.category,
        priority: initialData.priority,
        startDate: initialData.startDate.split("T")[0],
        targetClassIds: initialData.targetClassIds || [],
        targetRoles: initialData.targetRoles || [],
      });
    }
  }, [initialData]);
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const submitData = {
        ...formData,
        startDate: new Date(formData.startDate as string).toISOString(),
      };
      await onSubmit(submitData);
      onClose();
    } catch (err) {
      console.warn(err);
      alert("Failed to save announcement");
    } finally {
      setLoading(false);
    }
  };
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      {" "}
      <div className="bg-slate-800 rounded-xl border border-slate-700 w-full max-w-2xl shadow-2xl flex flex-col max-h-[90vh]">
        {" "}
        <div className="p-6 border-b border-slate-700 flex items-center justify-between shrink-0">
          {" "}
          <h2 className="text-xl font-bold text-white">
            {" "}
            {initialData ? "Edit Announcement" : "Create Announcement"}{" "}
          </h2>{" "}
          <button
            onClick={onClose}
            className="p-2 hover:bg-slate-700 rounded-lg text-slate-400 transition-colors"
          >
            {" "}
            <X className="w-5 h-5" />{" "}
          </button>{" "}
        </div>{" "}
        <div className="p-6 overflow-y-auto">
          {" "}
          <form
            id="announcement-form"
            onSubmit={handleSubmit}
            className="space-y-6"
          >
            {" "}
            <div>
              {" "}
              <label className="block text-sm font-medium text-slate-300 mb-1">
                Title
              </label>{" "}
              <input
                type="text"
                required
                value={formData.title}
                onChange={(e) =>
                  setFormData({ ...formData, title: e.target.value })
                }
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-2 text-white focus:ring-2 focus:ring-blue-500"
                placeholder="e.g., Parent-Teacher Meeting"
              />{" "}
            </div>{" "}
            <div className="grid grid-cols-2 gap-4">
              {" "}
              <div>
                {" "}
                <label className="block text-sm font-medium text-slate-300 mb-1">
                  Category
                </label>{" "}
                <select
                  value={formData.category}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      category: e.target.value as AnnouncementCategory,
                    })
                  }
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-2 text-white focus:ring-2 focus:ring-blue-500"
                >
                  {" "}
                  <option value="ACADEMIC">Academic</option>{" "}
                  <option value="EVENT">Event</option>{" "}
                  <option value="HOLIDAY">Holiday</option>{" "}
                  <option value="URGENT">Urgent</option>{" "}
                  <option value="OTHER">Other</option>{" "}
                </select>{" "}
              </div>{" "}
              <div>
                {" "}
                <label className="block text-sm font-medium text-slate-300 mb-1">
                  Priority
                </label>{" "}
                <select
                  value={formData.priority}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      priority: e.target.value as AnnouncementPriority,
                    })
                  }
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-2 text-white focus:ring-2 focus:ring-blue-500"
                >
                  {" "}
                  <option value="LOW">Low</option>{" "}
                  <option value="MEDIUM">Medium</option>{" "}
                  <option value="HIGH">High</option>{" "}
                  <option value="URGENT">Urgent</option>{" "}
                </select>{" "}
              </div>{" "}
            </div>{" "}
            <div>
              {" "}
              <label className="block text-sm font-medium text-slate-300 mb-1">
                Scope
              </label>{" "}
              <select
                value={formData.scope}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    scope: e.target.value as AnnouncementScope,
                    targetClassIds: [],
                    targetRoles: [],
                  })
                }
                disabled={isTeacher}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-2 text-white focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
              >
                {" "}
                <option value="SCHOOL">School Wide</option>{" "}
                <option value="CLASS">Class Specific</option>{" "}
                <option value="ROLE">Role Specific</option>{" "}
              </select>{" "}
              {isTeacher && (
                <p className="text-xs text-slate-400 mt-1">
                  Teachers can only create class-specific announcements.
                </p>
              )}{" "}
            </div>{" "}
            {formData.scope === "CLASS" && (
              <div>
                {" "}
                <label className="block text-sm font-medium text-slate-300 mb-1">
                  Target Classes
                </label>{" "}
                <div className="grid grid-cols-2 gap-2 mt-2">
                  {" "}
                  {classes.map((c) => (
                    <label
                      key={c.id}
                      className="flex items-center gap-2 p-2 rounded-lg border border-slate-700 bg-slate-900/50 hover:bg-slate-700 cursor-pointer"
                    >
                      {" "}
                      <input
                        type="checkbox"
                        checked={formData.targetClassIds?.includes(c.id)}
                        onChange={(e) => {
                          const current = formData.targetClassIds || [];
                          if (e.target.checked) {
                            setFormData({
                              ...formData,
                              targetClassIds: [...current, c.id],
                            });
                          } else {
                            setFormData({
                              ...formData,
                              targetClassIds: current.filter(
                                (id) => id !== c.id,
                              ),
                            });
                          }
                        }}
                        className="rounded border-slate-600 bg-slate-800 text-blue-500 focus:ring-blue-500"
                      />{" "}
                      <span className="text-sm text-slate-300">
                        {c.name}
                      </span>{" "}
                    </label>
                  ))}{" "}
                </div>{" "}
              </div>
            )}{" "}
            {formData.scope === "ROLE" && (
              <div>
                {" "}
                <label className="block text-sm font-medium text-slate-300 mb-1">
                  Target Roles
                </label>{" "}
                <div className="flex gap-4 mt-2">
                  {" "}
                  {["STUDENT", "PARENT", "TEACHER"].map((r) => (
                    <label
                      key={r}
                      className="flex items-center gap-2 cursor-pointer"
                    >
                      {" "}
                      <input
                        type="checkbox"
                        checked={formData.targetRoles?.includes(
                          r as TargetRole,
                        )}
                        onChange={(e) => {
                          const current = formData.targetRoles || [];
                          if (e.target.checked) {
                            setFormData({
                              ...formData,
                              targetRoles: [...current, r as TargetRole],
                            });
                          } else {
                            setFormData({
                              ...formData,
                              targetRoles: current.filter((id) => id !== r),
                            });
                          }
                        }}
                        className="rounded border-slate-600 bg-slate-800 text-blue-500 focus:ring-blue-500"
                      />{" "}
                      <span className="text-sm text-slate-300 capitalize">
                        {r.toLowerCase()}
                      </span>{" "}
                    </label>
                  ))}{" "}
                </div>{" "}
              </div>
            )}{" "}
            <div>
              {" "}
              <label className="block text-sm font-medium text-slate-300 mb-1">
                Start Date
              </label>{" "}
              <input
                type="date"
                required
                value={formData.startDate as string}
                onChange={(e) =>
                  setFormData({ ...formData, startDate: e.target.value })
                }
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-2 text-white focus:ring-2 focus:ring-blue-500"
              />{" "}
            </div>{" "}
            <div>
              {" "}
              <label className="block text-sm font-medium text-slate-300 mb-1">
                Content
              </label>{" "}
              <textarea
                required
                rows={5}
                value={formData.content}
                onChange={(e) =>
                  setFormData({ ...formData, content: e.target.value })
                }
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-2 text-white focus:ring-2 focus:ring-blue-500 resize-none"
                placeholder="Write announcement content here..."
              />{" "}
            </div>{" "}
          </form>{" "}
        </div>{" "}
        <div className="p-6 border-t border-slate-700 flex justify-end gap-3 shrink-0 bg-slate-800 rounded-b-xl">
          {" "}
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium text-slate-300 hover:text-white transition-colors"
          >
            {" "}
            Cancel{" "}
          </button>{" "}
          <button
            type="submit"
            form="announcement-form"
            disabled={loading}
            className="px-6 py-2 bg-blue-500 hover:bg-blue-600 text-white text-sm font-medium rounded-lg transition-colors disabled:opacity-50"
          >
            {" "}
            {loading
              ? "Saving..."
              : initialData
                ? "Save Changes"
                : "Publish Announcement"}{" "}
          </button>{" "}
        </div>{" "}
      </div>{" "}
    </div>
  );
}
