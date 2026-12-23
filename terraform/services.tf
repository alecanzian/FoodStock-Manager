
# -------------------- DB ----------------------

resource "railway_service" "db" {
  for_each   = railway_project.this
  name       = "db"
  project_id = each.value.id

  source_image = var.db_image

  volume = {
    name       = var.db_volume.name
    mount_path = var.db_volume.mount_path
  }
}

resource "railway_variable_collection" "db" {
  for_each       = railway_project.this
  environment_id = each.value.default_environment.id
  service_id     = railway_service.db[each.key].id

  variables = [
    { name = "POSTGRES_USER", value = var.postgres_user },
    { name = "POSTGRES_PASSWORD", value = var.postgres_password },
    { name = "POSTGRES_DB", value = var.postgres_db },
    { name = "PGDATA", value = "${var.db_volume.mount_path}/pgdata" },
    { name = "PORT", value = var.db_port },
  ]
}

# -------------------- BACKEND ----------------------

resource "railway_service" "backend" {
  for_each = railway_project.this

  name       = "backend"
  project_id = each.value.id
  depends_on = [railway_service.db]

  source_repo        = each.key == "dev" ? var.backend_dev_source.repo : null
  source_repo_branch = each.key == "dev" ? var.backend_dev_source.branch : null
  root_directory     = each.key == "dev" ? var.backend_dev_source.root_directory : null
  dockerfile_path    = each.key == "dev" ? var.backend_dev_source.dockerfile : null
  source_image       = each.key == "prod" ? var.backend_prod_image : null

  healthcheck_path    = "/health"
  healthcheck_timeout = 60

}

resource "railway_variable_collection" "backend" {
  for_each = railway_project.this

  environment_id = each.value.default_environment.id
  service_id     = railway_service.backend[each.key].id

  depends_on = [railway_variable_collection.db]

  variables = [
    {
      name  = "DATABASE_URL"
      value = "postgresql://$${{db.POSTGRES_USER}}:$${{db.POSTGRES_PASSWORD}}@$${{db.RAILWAY_PRIVATE_DOMAIN}}:$${{db.PORT}}/$${{db.POSTGRES_DB}}"
    },
    {
      name  = "FRONTEND_URL"
      value = "https://${railway_service_domain.frontend[each.key].domain}"
    },
    {
      name  = "PORT"
      value = var.backend_port
    }
  ]
}


# -------------------- FRONTEND ----------------------

resource "railway_service" "frontend" {
  for_each   = railway_project.this
  name       = "frontend"
  project_id = each.value.id

  source_repo        = each.key == "dev" ? var.frontend_dev_source.repo : null
  source_repo_branch = each.key == "dev" ? var.frontend_dev_source.branch : null
  root_directory     = each.key == "dev" ? var.frontend_dev_source.root_directory : null
  dockerfile_path    = each.key == "dev" ? var.frontend_dev_source.dockerfile : null
  source_image       = each.key == "prod" ? var.frontend_prod_image : null
}

resource "railway_variable_collection" "frontend" {
  for_each = railway_project.this

  environment_id = each.value.default_environment.id
  service_id     = railway_service.frontend[each.key].id


  # Ensures the backend exists before Railway resolves the references
  depends_on = [railway_service.backend, railway_variable_collection.backend]

  variables = [
    {
      name  = "API_URL"
      value = "http://$${{backend.RAILWAY_PRIVATE_DOMAIN}}:$${{backend.PORT}}/"
    },
    {
      name  = "PORT"
      value = var.frontend_port
    }
  ]
}

resource "railway_service_domain" "frontend" {
  for_each = railway_project.this

  subdomain      = "food-stock-frontend-${each.key}"
  environment_id = each.value.default_environment.id
  service_id     = railway_service.frontend[each.key].id
}