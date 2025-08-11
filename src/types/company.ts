export interface Company {
    id: number
    name: string
    website: string
    location: string
    status: "Active" | "Deactive"
    logo: string
    admin: {
      name: string
      avatar: string
      notifications: number
    }
  }
  