output "environments" {
  description = "Per-environment URLs and IDs for the Railway deployment"
  value = {
    for env, project in railway_project.this : env => {
      project_id      = project.id
      dashboard_url   = "https://railway.com/project/${project.id}"
      frontend_url    = "https://${railway_service_domain.frontend[env].domain}"
      frontend_id     = railway_service.frontend[env].id
      backend_id      = railway_service.backend[env].id
      db_id           = railway_service.db[env].id
      backend_private = "backend.railway.internal"
    }
  }
}
