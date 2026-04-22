"use client";

import {
  Users,
  UserPlus,
  Bell,
  Building,
  UserCircle,
  Search,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { motion, AnimatePresence } from "framer-motion";
import {
  useConnectionsQuery,
  usePendingConnectionsQuery,
  useConnectionRecommendationsQuery,
  useSendConnectionMutation,
  useRespondConnectionMutation,
} from "@/src/hooks/useConnection";
import { cn } from "@/src/lib/utils";
import { ConnectionModel } from "@/src/hooks/useConnection";
import { useTranslations } from "next-intl";

export default function NetworkPage() {
  const activeTab = "grow";

  // Queries
  const { data: connections = [] as ConnectionModel[] } = useConnectionsQuery();
  const { data: pending = [] as ConnectionModel[] } =
    usePendingConnectionsQuery();
  const { data: recommendations = [] as any[] } =
    useConnectionRecommendationsQuery();

  // Mutations
  const sendMutation = useSendConnectionMutation();
  const respondMutation = useRespondConnectionMutation();
  const t = useTranslations("Network");

  const handleResponse = (connectionId: number, accept: boolean) => {
    respondMutation.mutate(
      { connectionId, accept },
      {
        onSuccess: () => {
          toast.success(accept ? t("request_accepted") : t("request_rejected"));
        },
        onError: () => {
          toast.error(t("request_accept_error"));
        },
      },
    );
  };

  const handleConnect = (userId: number) => {
    sendMutation.mutate(userId, {
      onSuccess: () => {
        toast.success(t("connection_sent"));
      },
      onError: () => {
        toast.error(t("connection_error"));
      },
    });
  };

  return (
    <div className="aj-page py-8">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Sidebar: Network Overview */}
        <aside className="lg:col-span-3 space-y-6">
          <div className="aj-card p-6">
            <h3 className="font-bold text-lg mb-6 text-foreground">
              {t("network_manage")}
            </h3>
            <nav className="space-y-1">
              {[
                {
                  label: t("connections"),
                  icon: Users,
                  count: connections.length,
                  active: activeTab === "grow",
                },
                { label: t("requests"), icon: Bell, count: pending.length },
                { label: t("companies"), icon: Building, count: 0 },
                { label: t("groups"), icon: UserCircle, count: 0 },
              ].map((item) => (
                <button
                  key={item.label}
                  className={cn(
                    "w-full flex items-center justify-between p-3 rounded-xl transition-all duration-200 group",
                    item.active
                      ? "bg-primary/10 text-primary"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground",
                  )}
                >
                  <div className="flex items-center gap-3">
                    <item.icon
                      size={18}
                      className={
                        item.active
                          ? "text-primary"
                          : "group-hover:text-primary"
                      }
                    />
                    <span className="text-sm font-semibold">{item.label}</span>
                  </div>
                  <span className="text-xs font-bold opacity-70">
                    {item.count}
                  </span>
                </button>
              ))}
            </nav>
            <div className="mt-8 pt-8 border-t border-border/60">
              <div className="bg-primary/5 rounded-2xl p-4 text-center">
                <p className="text-xs text-muted-foreground mb-3 leading-relaxed">
                  {t("expand_network")}
                </p>
                <Button
                  variant="outline"
                  size="sm"
                  className="w-full text-xs font-bold rounded-xl border-primary/20 text-primary hover:bg-primary/10"
                >
                  {t("invite_friends")}
                </Button>
              </div>
            </div>
          </div>
        </aside>

        {/* Main Content Area */}
        <main className="lg:col-span-9 space-y-8">
          {/* Pending Invitations Section */}
          <AnimatePresence>
            {pending.length > 0 && (
              <motion.section
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="aj-card overflow-hidden"
              >
                <div className="p-4 bg-muted/20 border-b border-border/50 flex justify-between items-center">
                  <h2 className="font-bold text-sm text-foreground uppercase tracking-widest">
                    {t("pending_requests")}
                  </h2>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-primary font-bold text-xs hover:bg-primary/5"
                  >
                    {t("see_all")}
                  </Button>
                </div>
                <div className="divide-y divide-border/40">
                  {pending.map((req: ConnectionModel) => (
                    <div
                      key={req.id}
                      className="p-4 hover:bg-muted/10 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    >
                      <div className="flex items-center gap-4">
                        <div className="w-14 h-14 rounded-full bg-muted border border-border/50 overflow-hidden shrink-0">
                          {req.otherUser?.imageUrl ? (
                            <img
                              src={req.otherUser.imageUrl}
                              className="w-full h-full object-cover"
                              alt={req.otherUser?.fullName || "User"}
                              onError={(e) => {
                                (e.currentTarget as HTMLImageElement).src =
                                  "https://ui-avatars.com/api/?name=User";
                              }}
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center bg-primary/10 text-primary font-bold text-lg">
                              {req.otherUser?.fullName?.[0] || "?"}
                            </div>
                          )}
                        </div>
                        <div>
                          <h4 className="font-bold text-foreground text-sm leading-tight hover:underline cursor-pointer">
                            {req.otherUser?.fullName || "Full Name"}
                          </h4>
                          <p className="text-xs text-muted-foreground line-clamp-1">
                            {req.otherUser?.headline ||
                              "Software Developer at AI-JOB"}
                          </p>
                          <div className="flex items-center gap-2 mt-1 text-[11px] text-muted-foreground">
                            <Users size={12} />
                            <span>3 {t("mutual_connections")}</span>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 self-end sm:self-center">
                        <Button
                          onClick={() => handleResponse(req.id, false)}
                          variant="ghost"
                          size="sm"
                          className="rounded-full h-9 px-4 text-muted-foreground font-bold hover:text-red-600 hover:bg-red-50"
                        >
                          {t("reject")}
                        </Button>
                        <Button
                          onClick={() => handleResponse(req.id, true)}
                          size="sm"
                          className="rounded-full h-9 px-6 bg-primary font-bold shadow-sm"
                        >
                          {t("accept")}
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </motion.section>
            )}
          </AnimatePresence>

          {/* Recommendations Header */}
          <div className="aj-card p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-6 border-b-0 rounded-b-none">
            <div>
              <h2 className="text-2xl font-black font-heading text-foreground mb-1">
                {t("people_you_know")}
              </h2>
              <p className="text-sm text-muted-foreground">
                {t("based_on_profile")}
              </p>
            </div>
            <div className="relative group min-w-[280px]">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
              <Input
                placeholder={t("search_people")}
                className="pl-10 h-10 border-border/60 rounded-xl bg-muted/20"
              />
            </div>
          </div>

          {/* Recommendations Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {recommendations.length === 0 ? (
              <div className="col-span-full py-20 text-center aj-card border-dashed">
                <UserPlus
                  size={48}
                  className="text-muted-foreground/30 mx-auto mb-4"
                />
                <p className="text-muted-foreground font-medium">
                  {t("no_recommendations")}
                </p>
              </div>
            ) : (
              (recommendations as any[]).map((person, index: number) => (
                <motion.div
                  key={person.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className="aj-card flex flex-col justify-between overflow-hidden group hover:shadow-xl hover:shadow-primary/5 transition-all duration-300"
                >
                  <div className="relative">
                    <div className="h-16 bg-gradient-to-br from-primary/5 to-accent/5 opacity-50 group-hover:opacity-100 transition-opacity" />
                    <div className="px-4 pb-4 -mt-10 text-center">
                      <div className="relative inline-block mb-3">
                        <div className="w-16 h-16 rounded-2xl bg-muted border-4 border-background overflow-hidden shadow-lg transition-transform group-hover:scale-105">
                          {person.imageUrl ? (
                            <img
                              src={person.imageUrl}
                              className="w-full h-full object-cover"
                              alt={person.fullName || person.Name || "Member"}
                              onError={(e) => {
                                (
                                  e.currentTarget as HTMLImageElement
                                ).style.display = "none";
                              }}
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center bg-muted text-foreground/20">
                              <Users size={32} />
                            </div>
                          )}
                        </div>
                        <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-emerald-500 border-2 border-white rounded-full" />
                      </div>
                      <h4 className="font-bold text-foreground text-sm line-clamp-1 group-hover:text-primary transition-colors">
                        {person.fullName || person.Name || "User Name"}
                      </h4>
                      <p className="text-[11px] text-muted-foreground mt-1 line-clamp-2 min-h-[32px]">
                        {person.headline || "Employee at AI-JOB"}
                      </p>
                    </div>
                  </div>
                  <div className="px-5 pb-5 pt-2 text-center">
                    <div className="flex items-center justify-center gap-1.5 text-[10px] text-muted-foreground mb-4">
                      <Users size={12} />
                      <span>12 {t("mutual_connections")}</span>
                    </div>
                    <Button
                      onClick={() => handleConnect(person.userId || person.id)}
                      disabled={sendMutation.isPending}
                      variant="outline"
                      className="w-full rounded-xl border-primary/20 text-primary font-bold hover:bg-primary hover:text-white transition-all h-9"
                    >
                      <UserPlus size={14} className="mr-2" />
                      {t("connect")}
                    </Button>
                  </div>
                </motion.div>
              ))
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
