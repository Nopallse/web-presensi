
"use client"
import React, { useState } from "react";

import { Building2, CalendarClock, Home, LogOut, MapPin, Settings, Users, Calendar, ChevronDown, FileText, BarChart3, Smartphone } from "lucide-react"
import { usePathname, useRouter } from "next/navigation"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
} from "@/components/ui/sidebar"
import { Button } from "@/components/ui/button"
import { AuthService } from "@/lib/api-client"
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible"

export function AppSidebar() {
  const pathname = usePathname()
  const router = useRouter()
  const [openMenus, setOpenMenus] = useState<string[]>([])

  const handleLogout = () => {
    AuthService.logout()
  }

  // Check authentication and get user level
  const user = AuthService.getCurrentUser()
  const isAuthenticated = AuthService.isAuthenticated()

  // Redirect ke login jika belum login
  React.useEffect(() => {
    if (!isAuthenticated) {
      router.replace("/login");
    }
  }, [isAuthenticated, router]);

  // Jangan tampilkan sidebar di halaman login
  if (pathname === "/login") {
    return null;
  }

  // Toggle submenu
  const toggleMenu = (menuPath: string) => {
    setOpenMenus(prev => 
      prev.includes(menuPath) 
        ? prev.filter(path => path !== menuPath)
        : [...prev, menuPath]
    )
  }

  // Check if menu is active (including submenu paths)
  const isMenuActive = (menuPath: string, submenu?: { title: string; path: string; }[]) => {
    if (pathname === menuPath) return true
    if (submenu) {
      return submenu.some(sub => pathname === sub.path)
    }
    return false
  }

  // Define menu types
  type MenuItem = {
    title: string;
    icon: React.ComponentType<any>;
    path: string;
    submenu?: { title: string; path: string; }[];
  };

  const menuAll: MenuItem[] = [
    {
      title: "Dashboard",
      icon: Home,
      path: "/dashboard",
    },
    {
      title: "Karyawan",
      icon: Users,
      path: "/karyawan",
    },
    {
      title: "SKPD",
      icon: Building2,
      path: "/skpd",
    },
    {
      title: "Lokasi",
      icon: MapPin,
      path: "/lokasi",
    },
    {
      title: "Kegiatan",
      icon: Calendar,
      path: "/kegiatan",
    },
    {
      title: "Presensi",
      icon: CalendarClock,
      path: "/presensi",
    },
    {
      title: "Jam Dinas",
      icon: CalendarClock,
      path: "/jam-dinas",
      submenu: [
        {
          title: "Kelola Jam Dinas",
          path: "/jam-dinas",
        },
        {
          title: "Jam Dinas per Organisasi",
          path: "/jam-dinas/organisasi",
        },
      ],
    },
    {
      title: "Pengaturan",
      icon: Settings,
      path: "/pengaturan",
    },
  ];

  const menuLevel2: MenuItem[] = [
    {
      title: "Dashboard",
      icon: Home,
      path: "/dashboard",
    },
    {
      title: "Karyawan",
      icon: Users,
      path: "/karyawan",
    },
    {
      title: "Presensi",
      icon: CalendarClock,
      path: "/presensi",
    },
    {
      title: "Permintaan Reset Device",
      icon: Smartphone,
      path: "/admin/device-reset/requests",
    },
    {
      title: "Laporan",
      icon: BarChart3,
      path: "/laporan",
    },
    {
      title: "Pengaturan",
      icon: Settings,
      path: "/pengaturan",
    },
  ];

  const menuLevel3: MenuItem[] = [
    {
      title: "Dashboard",
      icon: Home,
      path: "/dashboard",
    },
    {
      title: "Karyawan",
      icon: Users,
      path: "/karyawan",
    },
    {
      title: "Presensi",
      icon: CalendarClock,
      path: "/presensi",
    },
    {
      title: "Permintaan Reset Device",
      icon: Smartphone,
      path: "/admin/device-reset/requests",
    },
    {
      title: "Laporan",
      icon: BarChart3,
      path: "/laporan",
    },
    {
      title: "Pengaturan",
      icon: Settings,
      path: "/pengaturan",
    },
  ];

  let menuItems: MenuItem[] = [];
  if (user?.level === "1") {
    menuItems = menuAll;
  } else if (user?.level === "2") {
    menuItems = menuLevel2;
  } else if (user?.level === "3") {
    menuItems = menuLevel3;
  } else {
    menuItems = [];
  }

  return (
    <Sidebar className="bg-white border-r border-gray-200">
      <SidebarHeader className="p-6 border-b border-gray-100">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-600 text-white">
            <Building2 className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-gray-900">Presensi</h2>
            <p className="text-sm text-gray-500">Admin Panel</p>
          </div>
        </div>
      </SidebarHeader>
      
      <SidebarContent className="p-4">
        <SidebarMenu>
          {menuItems.map((item) => (
            <SidebarMenuItem key={item.path}>
              {item.submenu ? (
                <Collapsible 
                  open={openMenus.includes(item.path) || isMenuActive(item.path, item.submenu)} 
                  onOpenChange={() => toggleMenu(item.path)}
                >
                  <CollapsibleTrigger asChild>
                    <SidebarMenuButton 
                      className={`
                        w-full justify-between gap-3 px-3 py-2.5 rounded-lg transition-all duration-200
                        ${isMenuActive(item.path, item.submenu)
                          ? 'bg-blue-50 text-blue-700 border border-blue-200' 
                          : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                        }
                      `}
                    >
                      <div className="flex items-center gap-3">
                        <item.icon className={`h-4 w-4 ${isMenuActive(item.path, item.submenu) ? 'text-blue-600' : 'text-gray-400'}`} />
                        <span className="font-medium">{item.title}</span>
                      </div>
                      <ChevronDown className={`h-4 w-4 transition-transform ${
                        openMenus.includes(item.path) || isMenuActive(item.path, item.submenu) ? 'transform rotate-180' : ''
                      }`} />
                    </SidebarMenuButton>
                  </CollapsibleTrigger>
                  <CollapsibleContent className="ml-6 mt-1 space-y-1">
                    {item.submenu?.map((subItem: { title: string; path: string; }) => (
                      <SidebarMenuButton 
                        key={subItem.path}
                        asChild 
                        isActive={pathname === subItem.path}
                        className={`
                          w-full justify-start gap-3 px-3 py-2 rounded-lg transition-all duration-200 text-sm
                          ${pathname === subItem.path
                            ? 'bg-blue-100 text-blue-700 border border-blue-200' 
                            : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                          }
                        `}
                      >
                        <a href={subItem.path} className="flex items-center">
                          <span>{subItem.title}</span>
                        </a>
                      </SidebarMenuButton>
                    ))}
                  </CollapsibleContent>
                </Collapsible>
              ) : (
                <SidebarMenuButton 
                  asChild 
                  isActive={pathname === item.path} 
                  tooltip={item.title}
                  className={`
                    w-full justify-start gap-3 px-3 py-2.5 rounded-lg transition-all duration-200
                    ${pathname === item.path 
                      ? 'bg-blue-50 text-blue-700 border border-blue-200' 
                      : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                    }
                  `}
                >
                  <a href={item.path} className="flex items-center">
                    <item.icon className={`h-4 w-4 ${pathname === item.path ? 'text-blue-600' : 'text-gray-400'}`} />
                    <span className="font-medium">{item.title}</span>
                  </a>
                </SidebarMenuButton>
              )}
            </SidebarMenuItem>
          ))}
        </SidebarMenu>
      </SidebarContent>
      
      <SidebarFooter className="p-4 border-t border-gray-100">
        <Button 
          variant="ghost" 
          className="w-full justify-start gap-3 px-3 py-2.5 text-gray-600 hover:bg-red-50 hover:text-red-600 rounded-lg" 
          onClick={handleLogout}
        >
          <LogOut className="h-4 w-4" />
          <span className="font-medium">Logout</span>
        </Button>
      </SidebarFooter>
      
      <SidebarRail className="bg-gray-100" />
    </Sidebar>
  )
}
