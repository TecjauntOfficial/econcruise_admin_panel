import api from "@/lib/api";

export const fetchProjects = () => api.get("/projects");
export const createProject = (data: any) => api.post("/projects", data);
