"use client";

import { useProfileQuery } from "@/src/hooks/useProfileQueries";
import { useProfileUIStore } from "@/src/store/useProfileUIStore";
import { 
  Edit2, 
  MapPin, 
  Link as LinkIcon, 
  MoreHorizontal, 
  Mail, 
  UserPlus,
  ArrowUpRight,
  Globe,
  Award,
  ShieldCheck
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import { useTranslations } from "next-intl";

interface ProfileHeaderProps {
  userId: number;
  isOwner: boolean;
}

export function ProfileHeader({ userId, isOwner }: ProfileHeaderProps) {
  const { data: profile, isLoading } = useProfileQuery(userId);
  const setEditBasicOpen = useProfileUIStore((s) => s.setEditBasicOpen);
  const t = useTranslations("Profile");
  const c = useTranslations("Common");

  if (isLoading) {
    return (
      <div className="aj-card overflow-hidden animate-pulse">
        <div className="h-48 bg-muted" />
        <div className="p-8 space-y-4">
           <div className="w-32 h-32 rounded-full bg-muted -mt-24 border-4 border-background" />
           <div className="h-8 bg-muted w-1/3 rounded-lg" />
           <div className="h-4 bg-muted w-1/2 rounded-lg" />
        </div>
      </div>
    );
  }

  const fullName = profile?.fullName || (profile?.firstName ? `${profile.firstName} ${profile.lastName || ""}`.trim() : t("default_user"));
  const headline = profile?.headline || t("default_headline");
  const about = profile?.about || t("add_about");
  const photoUrl = profile?.photoUrl;
  const backgroundUrl = profile?.backgroundPhotoUrl;

  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      className="aj-card overflow-hidden"
    >
      {/* Banner / Cover */}
      <div className="relative h-56 w-full overflow-hidden group">
        <div 
          className="absolute inset-0 bg-gradient-to-br from-primary via-primary/80 to-accent/60"
          style={backgroundUrl ? { 
            backgroundImage: `url(${backgroundUrl.startsWith('http') ? backgroundUrl : `/${backgroundUrl}`})`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
          } : {}}
        />
        <div className="absolute inset-0 bg-black/10 group-hover:bg-black/20 transition-colors" />
        
        {isOwner && (
          <Button 
             variant="secondary" 
             size="sm" 
             className="absolute top-4 right-4 rounded-full opacity-0 group-hover:opacity-100 transition-opacity bg-white/90 backdrop-blur-md"
          >
             <Edit2 size={14} className="mr-2" /> {t("change_background")}
          </Button>
        )}
      </div>

      <div className="px-8 pb-8 relative mt-[-4rem]">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          {/* Avatar Section */}
          <div className="flex flex-col md:flex-row md:items-end gap-6">
             <div className="relative group">
                <div className="w-36 h-36 rounded-3xl bg-secondary border-4 border-background overflow-hidden shadow-2xl transition-transform hover:scale-[1.02]">
                   {photoUrl ? (
                     <img
                       src={photoUrl.startsWith("http") ? photoUrl : `/${photoUrl}`}
                       alt={fullName}
                       className="w-full h-full object-cover"
                     />
                   ) : (
                     <div className="w-full h-full flex items-center justify-center bg-primary/10 text-primary font-black text-4xl">
                        {fullName.charAt(0)}
                     </div>
                   )}
                </div>
                {isOwner && (
                   <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center rounded-3xl cursor-pointer backdrop-blur-[2px]">
                      <Edit2 className="text-white" size={24} />
                   </div>
                )}
             </div>

             <div className="pb-2">
                <div className="flex items-center gap-2 mb-1">
                   <h1 className="text-3xl font-black racking-tight text-[#14c0c6]">{fullName}</h1>
                   <ShieldCheck className="text-primary" size={20} />
                </div>
                <p className="text-lg font-medium  leading-snug max-w-xl text-[#14c0c6]">{headline}</p>
                
                <div className="flex flex-wrap items-center gap-x-5 gap-y-2 mt-4 text-sm text-muted-foreground font-medium">
                   <div className="flex items-center gap-1.5">
                      <MapPin size={14} className="text-primary" />
                      {profile?.location || c("location_tj")}
                   </div>
                   <div className="flex items-center gap-1.5">
                      <Award size={14} className="text-primary" />
                      <span>500+ {t("connections").toLowerCase()}</span>
                   </div>
                   <div className="flex items-center gap-1.5">
                      <Globe size={14} className="text-primary" />
                      <span className="hover:text-primary cursor-pointer hover:underline transition-colors">aijob.tj/profile</span>
                   </div>
                </div>
             </div>
          </div>

          {/* Call to Actions */}
          <div className="flex items-center gap-3 md:pb-2">
            {isOwner ? (
              <Button 
                onClick={() => setEditBasicOpen(true)}
                className="rounded-xl font-bold bg-primary hover:bg-primary/90 shadow-lg shadow-primary/20 px-6"
              >
                <Edit2 className="w-4 h-4 mr-2" /> {t("edit")}
              </Button>
            ) : (
              <>
                <Button className="rounded-xl font-bold bg-primary hover:bg-primary/90 shadow-lg shadow-primary/20 px-6">
                  <UserPlus className="w-4 h-4 mr-2" /> {t("connect_btn")}
                </Button>
                <Button variant="outline" className="rounded-xl font-bold border-primary/20 text-primary hover:bg-primary/5 px-6">
                  <Mail className="w-4 h-4 mr-2" /> {t("message_btn")}
                </Button>
              </>
            )}
            <Button variant="ghost" size="icon" className="rounded-xl hover:bg-muted border border-transparent hover:border-border/50">
               <MoreHorizontal size={20} />
            </Button>
          </div>
        </div>

        {/* About Section - Integrated into Header Card for Cohesion */}
        <div className="mt-10 pt-8 border-t border-border/60">
           <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-black text-foreground">{t("about_me")}</h2>
              {isOwner && (
                 <Button 
                   onClick={() => setEditBasicOpen(true)}
                   variant="ghost" 
                   size="sm" 
                   className="h-8 text-xs font-bold rounded-lg text-primary hover:bg-primary/5"
                 >
                    {t("edit")}
                 </Button>
              )}
           </div>
           <p className="text-muted-foreground leading-relaxed text-sm lg:text-base whitespace-pre-wrap max-w-4xl">
              {about}
           </p>
           {profile?.website && (
              <div className="mt-6 flex items-center gap-2 text-primary font-bold text-sm bg-primary/5 w-fit px-4 py-2 rounded-xl border border-primary/10 cursor-pointer hover:bg-primary/10 transition-colors">
                 <LinkIcon size={14} /> 
                 <span>{profile.website}</span>
                 <ArrowUpRight size={14} />
              </div>
           )}
        </div>
      </div>
    </motion.div>
  );
}

