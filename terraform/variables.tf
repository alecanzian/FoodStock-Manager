variable "railway_token" {
  type        = string
  description = "API token used to authenticate the provider"
  sensitive   = true
  ephemeral   = true
}

variable "workspace_id" {
  type        = string
  description = "Workspace Id. do Ctrl + K and then copy active workspace in Railway UI to get it."
  sensitive   = true
}

variable "postgres_user" {
  type        = string
  description = "The postgres user"
}

variable "postgres_password" {
  type        = string
  description = "The postgres password"
  sensitive   = true
}

variable "postgres_db" {
  type        = string
  description = "The db name"
}

variable "backend_port" {
  type        = number
  description = "Container PORT the backend listen to."
}

variable "frontend_port" {
  type        = number
  description = "Container PORT nginx listen to."
}

variable "db_port" {
  type        = number
  description = "Container PORT the db listen to."

}

variable "environments" {
  description = "Environments to create, as key = Railway environment name"
  type        = map(string)
  default = {
    prod = "production"
  }

  validation {
    condition     = alltrue([for k in keys(var.environments) : contains(["prod", "dev"], k)])
    error_message = "Only the keys prod and dev are allowed."
  }
}

variable "backend_dev_source" {
  description = "Source repository settings for the backend in dev"
  type = object({
    repo           = string
    branch         = string
    root_directory = string
    dockerfile     = string
  })
}

variable "backend_prod_image" {
  description = "Published backend image used in prod"
  type        = string
}



variable "db_image" {
  description = "Postgres image, pinned by digest"
  type        = string
}

variable "db_volume" {
  description = "Volume attached to the db service"
  type = object({
    name       = string
    mount_path = string
  })
}


variable "frontend_dev_source" {
  description = "Source repository settings for the frontend in dev"
  type = object({
    repo           = string
    branch         = string
    root_directory = string
    dockerfile     = string
  })
}

variable "frontend_prod_image" {
  description = "Published frontend image used in prod"
  type        = string
}