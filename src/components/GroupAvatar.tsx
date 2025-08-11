import { useState } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

// Types for a team member
type TeamMember = {
  id: number;
  name: string;
  initials: string;
  avatar: string;
};

// Type for the team data
type TeamData = {
  members: TeamMember[];
  totalCount: number;
};

// Props for the GroupAvatarStack component
type GroupAvatarStackProps = {
  members: TeamMember[];
  totalCount: number;
  maxDisplay?: number;
  size?: "sm" | "md" | "lg";
};

export default function GroupAvatars() {
  // Sample team data with avatars
  const [team, setTeam] = useState<TeamData>({
    members: [
      {
        id: 1,
        name: "Alex Rodriguez",
        initials: "AR",
        avatar: "/api/placeholder/32/32" // Replace with your actual image path
      },
      {
        id: 2,
        name: "Michael Chen",
        initials: "MC",
        avatar: "/api/placeholder/32/32" // Replace with your actual image path
      },
      {
        id: 3,
        name: "Sarah Johnson",
        initials: "SJ",
        avatar: "/api/placeholder/32/32"
      },
      {
        id: 4,
        name: "Emily Wong",
        initials: "EW",
        avatar: "/api/placeholder/32/32"
      }
    ],
    // Additional team members not shown in the avatars
    totalCount: 92
  });

  // Number of avatars to display before showing the count
  const maxDisplayAvatars = 2;
  
  // Calculate remaining members not shown in avatars
  const remainingCount = team.totalCount - team.members.length;

  return (
    <div className="flex flex-col space-y-8">
      <h3 className="text-lg font-medium">Simple Group Avatars</h3>
      
      {/* Basic implementation like your example */}
      <div className="flex items-center gap-2">
        <div className="flex -space-x-2">
          {team.members.slice(0, maxDisplayAvatars).map(member => (
            <Avatar key={member.id} className="h-8 w-8 border-2 border-white">
              <AvatarImage src={member.avatar} alt={member.name} />
              <AvatarFallback>{member.initials}</AvatarFallback>
            </Avatar>
          ))}
          <div className="h-8 w-8 rounded-full bg-gray-200 flex items-center justify-center border-2 border-white text-xs font-medium">
            +{team.members.length - maxDisplayAvatars}
          </div>
        </div>
        <span className="text-sm text-gray-500">{team.totalCount}</span>
      </div>

      <h3 className="text-lg font-medium mt-8">Enhanced Group Avatars (Like Your Image)</h3>
      
      {/* Enhanced implementation like your screenshot */}
      <div className="flex items-center gap-2">
        <div className="flex -space-x-3">
          {/* Show first avatar */}
          <Avatar className="h-10 w-10 border-2 border-white">
            <AvatarImage src={team.members[0].avatar} alt={team.members[0].name} />
            <AvatarFallback>{team.members[0].initials}</AvatarFallback>
          </Avatar>
          
          {/* Show second avatar */}
          <Avatar className="h-10 w-10 border-2 border-white">
            <AvatarImage src={team.members[1].avatar} alt={team.members[1].name} />
            <AvatarFallback>{team.members[1].initials}</AvatarFallback>
          </Avatar>
        </div>
        
        {/* Count circle */}
        <div className="h-12 w-12 rounded-full bg-gray-100 flex items-center justify-center text-lg font-medium text-gray-700">
          {team.totalCount}
        </div>
      </div>

      <h3 className="text-lg font-medium mt-8">Configurable Group Avatars</h3>
      
      {/* More configurable component */}
      <GroupAvatarStack 
        members={team.members} 
        totalCount={team.totalCount} 
        maxDisplay={2} 
      />
    </div>
  );
}

// Reusable component for avatar stacks
function GroupAvatarStack({ members, totalCount, maxDisplay = 3, size = "md" }: GroupAvatarStackProps) {
  // Size variants
  const sizes = {
    sm: "h-6 w-6",
    md: "h-8 w-8",
    lg: "h-10 w-10"
  };
  
  // Size for the count bubble
  const countSizes = {
    sm: "h-8 w-8 text-xs",
    md: "h-10 w-10 text-sm",
    lg: "h-12 w-12 text-base"
  };
  
  // Whether to show the +X badge on the last avatar
  const shouldShowRemainingBadge = members.length > maxDisplay;
  
  // How many to display
  const displayMembers = members.slice(0, maxDisplay);
  
  // Remaining count for the badge
  const remainingMemberCount = members.length - maxDisplay;

  return (
    <div className="flex items-center gap-3">
      <div className="flex -space-x-2">
        {displayMembers.map((member) => (
          <Avatar key={member.id} className={`${sizes[size]} border-2 border-white`}>
            <AvatarImage src={member.avatar} alt={member.name} />
            <AvatarFallback>{member.initials}</AvatarFallback>
          </Avatar>
        ))}
        
        {shouldShowRemainingBadge && (
          <div className={`${sizes[size]} rounded-full bg-gray-200 flex items-center justify-center border-2 border-white font-medium`}>
            +{remainingMemberCount}
          </div>
        )}
      </div>
      
      {/* Total count circle */}
      <div className={`${countSizes[size]} rounded-full bg-gray-100 flex items-center justify-center font-medium text-gray-700`}>
        {totalCount}
      </div>
    </div>
  );
}