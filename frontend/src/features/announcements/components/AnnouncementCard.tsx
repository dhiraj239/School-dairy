import React from "react";
import { Announcement } from "../../../../../backend/src/modules/announcements/types.js";
import {
  AlertCircle,
  Calendar,
  GraduationCap,
  Info,
  Pin,
  Clock,
  Trash2,
  Edit2,
  CheckCircle,
} from "lucide-react";
interface AnnouncementCardProps {
  announcement: Announcement;
  isRead?: boolean;
  onMarkAsRead?: (id: string) => void;
  onEdit?: (a: Announcement) => void;
  onDelete?: (id: string) => void;
  canManage?: boolean;
}
const categoryConfig = {
  ACADEMIC: {
    icon: GraduationCap,
    color: "text-blue-400",
    bg: "bg-blue-400/10",
  },
  EVENT: { icon: Calendar, color: "text-purple-400", bg: "bg-purple-400/10" },
  HOLIDAY: { icon: Pin, color: "text-emerald-400", bg: "bg-emerald-400/10" },
  URGENT: { icon: AlertCircle, color: "text-red-400", bg: "bg-red-400/10" },
  OTHER: { icon: Info, color: "text-slate-400", bg: "bg-slate-400/10" },
};
export default function AnnouncementCard({
  announcement,
  isRead,
  onMarkAsRead,
  onEdit,
  onDelete,
  canManage,
}: AnnouncementCardProps) {
  const config = categoryConfig[announcement.category] || categoryConfig.OTHER;
  const Icon = config.icon;
  const isUrgent = announcement.priority === "URGENT";
  return (
    <div
      className={`p-5 rounded-xl border relative overflow-hidden transition-all duration-200 ${!isRead && !canManage ? "border-blue-500/50 bg-blue-900/10" : "border-slate-700 bg-slate-800"}`}
    >
      {" "}
      {isUrgent && (
        <div className="absolute top-0 left-0 w-1 h-full bg-red-500 shadow-[0_0_10px_rgba(239,68,68,0.5)]" />
      )}{" "}
      <div className="flex items-start justify-between">
        {" "}
        <div className="flex items-start gap-4">
          {" "}
          <div className={`p-3 rounded-lg ${config.bg}`}>
            {" "}
            <Icon className={`w-6 h-6 ${config.color}`} />{" "}
          </div>{" "}
          <div>
            {" "}
            <div className="flex items-center gap-3 mb-1">
              {" "}
              <h3 className="text-lg font-semibold text-white">
                {announcement.title}
              </h3>{" "}
              {!isRead && !canManage && (
                <span className="px-2 py-0.5 rounded-full bg-blue-500/20 text-blue-400 text-xs font-medium border border-blue-500/20">
                  {" "}
                  New{" "}
                </span>
              )}{" "}
              {isUrgent && (
                <span className="px-2 py-0.5 rounded-full bg-red-500/20 text-red-400 text-xs font-medium border border-red-500/20 flex items-center gap-1">
                  {" "}
                  <AlertCircle className="w-3 h-3" /> Urgent{" "}
                </span>
              )}{" "}
            </div>{" "}
            <div className="flex items-center gap-4 text-xs text-slate-400 mb-3">
              {" "}
              <span className="flex items-center gap-1">
                {" "}
                <Clock className="w-3 h-3" />{" "}
                {new Date(announcement.startDate).toLocaleDateString()}{" "}
              </span>{" "}
              <span className="capitalize px-2 py-0.5 bg-slate-700 rounded-md">
                {" "}
                {announcement.scope.toLowerCase()} Scope{" "}
              </span>{" "}
            </div>{" "}
            <p className="text-slate-300 text-sm whitespace-pre-wrap">
              {announcement.content}
            </p>{" "}
          </div>{" "}
        </div>{" "}
        <div className="flex items-center gap-2">
          {" "}
          {canManage && (
            <>
              {" "}
              <button
                onClick={() => onEdit?.(announcement)}
                className="p-2 hover:bg-slate-700 rounded-lg text-slate-400 hover:text-white transition-colors"
                title="Edit"
              >
                {" "}
                <Edit2 className="w-4 h-4" />{" "}
              </button>{" "}
              <button
                onClick={() => onDelete?.(announcement.id)}
                className="p-2 hover:bg-red-500/20 rounded-lg text-slate-400 hover:text-red-400 transition-colors"
                title="Delete"
              >
                {" "}
                <Trash2 className="w-4 h-4" />{" "}
              </button>{" "}
            </>
          )}{" "}
          {!canManage && !isRead && (
            <button
              onClick={() => onMarkAsRead?.(announcement.id)}
              className="flex items-center gap-2 px-3 py-1.5 bg-blue-500 hover:bg-blue-600 text-white text-sm font-medium rounded-lg transition-colors"
            >
              {" "}
              <CheckCircle className="w-4 h-4" /> Mark as Read{" "}
            </button>
          )}{" "}
        </div>{" "}
      </div>{" "}
    </div>
  );
}
