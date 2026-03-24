"use client";
import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

const AdminSidebar = () => {
  const pathname = usePathname();
  const router = useRouter();
  const [isCollapsed, setIsCollapsed] = useState(false);

  const [permissions, setPermissions] = useState([]);
  const [isAgentLogged, setIsAgentLogged] = useState(false);

  useEffect(() => {
    async function checkSession() {
      try {
        const res = await fetch("/api/check-agent-session");
        const data = await res.json();

        if (data.status === "success") {
          setIsAgentLogged(true);
          setPermissions(data.permissions || []);
        } else {
          setIsAgentLogged(false);
          setPermissions([]);
        }
      } catch (err) {
        console.log("Session check failed");
      }
    }

    checkSession();
  }, []);

  const handleLogout = async () => {
    try {
      await fetch("/api/logout", { method: "POST" });

      if (isAgentLogged) {
        router.push("/admin/agent");
      } else {
        router.push("/admin");
      }
    } catch (error) {
      console.log("Logout Failed", error);
    }
  };

  // ⭐ NEW MENU ITEMS WITH TWO DASHBOARDS ⭐
  const menuItems = [
    // ADMIN DASHBOARD (only for admin)
    {
      title: "Admin Dashboard",
      key: "admin_dashboard",
      href: "/admin/myadmin/dashboard",
      isForAgent: false,   // only admin
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"
            d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 
            0 01-1 1h-3m-6 0h6" />
        </svg>
      ),
    },

    // AGENT DASHBOARD (only for agent)
    {
      title: "Agent Dashboard",
      key: "Dashboard",
      href: "/admin/myadmin/agentdashboard",
      isForAgent: true, // only agent
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"
            d="M3 3h18v18H3z" />
        </svg>
      ),
    },

    {
      title: "User Creation",
      key: "User Creation",
      href: "/admin/myadmin/usercreation",
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"
            d="M5.121 17.804A4 4 0 017 10h10a4 4 0 011.879 7.804M15 11a3 3 0 11-6 0 
            3 3 0 016 0z" />
        </svg>
      ),
    },

    {
      title: "Agent Creation",
      key: "agent_creation",
      href: "/admin/myadmin/agentcreation",
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"
            d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 
            00-7-7z" />
        </svg>
      ),
    },

    {
      title: "Game Creation",
      key: "Game Creation",
      href: "/admin/myadmin/gamecreation",
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
            d="M9.75 9.75h.008v.008H9.75V9.75zM14.25 14.25h.008v.008h-.008v-.008z" />
          <path strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
            d="M12 3a9 9 0 110 18 9 9 0 010-18z" />
        </svg>
      ),
    },

    {
      title: "User Bet History",
      key: "User Bet History",
      href: "/admin/myadmin/userBethistory",
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"
            d="M4 6h16M4 10h16M4 14h16M4 18h16" />
        </svg>
      ),
    },

    {
      title: "Game Rules",
      key: "Game Rules",
      href: "/admin/myadmin/gameRules",
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeWidth="2" d="M12 6v12m6-6H6" />
        </svg>
      ),
    },

    {
      title: "Support",
      key: "Support",
      href: "/admin/myadmin/support",
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeWidth="2"
            d="M18 10a6 6 0 10-12 0v4a6 6 0 0012 0v-4z" />
        </svg>
      ),
    },

    {
      title: "Privacy",
      key: "Privacy",
      href: "/admin/myadmin/privacy",
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeWidth="2"
            d="M12 3l8 4v6c0 5-3 9-8 10-5-1-8-5-8-10V7l8-4z" />
        </svg>
      ),
    },
  ];

  // ⭐ SHOW BASED ON LOGIN TYPE ⭐
  const filteredItems = menuItems.filter((item) => {
    if (item.isForAgent === true && !isAgentLogged) return false;
    if (item.isForAgent === false && isAgentLogged) return false;

    // permission filtering (if agent)
    if (isAgentLogged && permissions.length > 0) {
      return permissions.includes(item.key);
    }

    return true;
  });

  return (
    <div className={`text-black h-screen transition-all duration-300 ${isCollapsed ? "w-16" : "w-64"}`}>
      <div className="flex items-center justify-between p-4 border-b border-gray-300 text-black">
        {!isCollapsed && <h2 className="text-xl font-bold text-black">Admin Panel</h2>}
        <button
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="p-2 rounded-md hover:bg-gray-200 transition-colors text-black"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>
      </div>

      <nav className="mt-6">
        <ul className="space-y-2 px-3 text-black">
          {filteredItems.map((item) => {
            const active = pathname === item.href;
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className={`flex items-center px-3 py-3 rounded-md transition-colors ${
                    active ? "bg-blue-400 text-white" : "text-black hover:bg-gray-100"
                  }`}
                >
                  <span>{item.icon}</span>
                  {!isCollapsed && <span className="ml-3 font-medium">{item.title}</span>}
                </Link>
              </li>
            );
          })}

          {/* Logout */}
          <li>
            <button
              onClick={handleLogout}
              className="flex items-center w-full px-3 py-3 rounded-md text-left text-black hover:bg-red-200"
            >
              <svg className="w-5 h-5 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M17 16l4-4m0 0l-4-4m4 4H7" />
              </svg>
              {!isCollapsed && (
                <span className="ml-3 font-medium text-red-700">
                  Logout ({isAgentLogged ? "Agent" : "Admin"})
                </span>
              )}
            </button>
          </li>
        </ul>
      </nav>
    </div>
  );
};

export default AdminSidebar;
