# Railway Infrastructure

![alt text](image.png)

Terraform configuration that creates a Railway workspace project with two environments, `production` and `development`, and deploys the backend, frontend, and Postgres database into each one.

## Disclaimer
**As of now, the application does not have user management, so everyone can potentially access your application if the frontend public domain is known.**

## Structure

```
terraform/
├── image.png                          # Architecture diagram
├── main.tf                            # Railway projects and environments
├── services.tf                        # db, backend, and frontend services, variables, and domains
├── outputs.tf                         # Environment URLs and IDs
├── variables.tf                       # Input variable declarations
├── terraform.tf                       # Terraform and provider versions
├── secret.auto.tfvars.example         # Template for secret.auto.tfvars
└── terraform.tfvars.example           # Template for terraform.tfvars
```

## Prerequisites

- [Terraform](https://developer.hashicorp.com/terraform/install) 1.17 or later (see `terraform.tf`)
- A **Railway account** and an **API token**, created in `Settings → Tokens`
- Your Railway **workspace ID**: open `Settings → General`, press `Ctrl/Cmd + K`, and choose **Copy Active Workspace ID**
- A **Docker Hub** account with push access to `alecanzian/food-stock-manager-backend` and `alecanzian/food-stock-manager-frontend`

## Configuration

Terraform loads both `*.auto.tfvars` and `terraform.tfvars` automatically, so you don't need to pass them on the command line.

### Secrets: `secret.auto.tfvars`

Copy `secret.auto.tfvars.example` to `secret.auto.tfvars` and fill in:

```terraform
railway_token     = "your_railway_token"
workspace_id      = "your_workspace_id"
postgres_password = "your_db_password"
```

Use a password with only letters and digits. Characters such as `@`, `:`, `/`, `?`, or `#` break the `DATABASE_URL` connection string.

### Non-secret configuration: `terraform.tfvars`

Copy `terraform.tfvars.example` to `terraform.tfvars` and adjust the values. It defines:

- `environments`: which environments to create (see below)
- Postgres: `postgres_user`, `postgres_db`, `db_port`, `db_image`, and `db_volume`
- Backend: `backend_port`, `backend_prod_image`, and `backend_dev_source`
- Frontend: `frontend_port`, `frontend_prod_image`, and `frontend_dev_source`

Do not commit `secret.auto.tfvars`, `terraform.tfvars`, or any `.tfstate` file.

### Selecting environments

By default only `prod` is created. To create `dev` or both, set `environments` in `terraform.tfvars`:

```terraform
# dev only
environments = { dev = "development" }

# both
environments = {
  prod = "production"
  dev  = "development"
}
```

Removing an environment that already exists destroys it. Check `terraform plan` for `destroy` lines before you apply.

### Railway plan limits

The project deploys on Railway's Free plan, but only one environment fits within its resource limit. Creating `prod` alone works. Creating both `prod` and `dev` runs out of resources, and Terraform fails partway through with a `Free plan resource provision limit exceeded` error. To deploy both environments, upgrade the Railway plan.

## Images

Each environment gets its backend and frontend from a different source:

- `development` builds the services from the GitHub repository, using the settings in `backend_dev_source` and `frontend_dev_source`.
- `production` runs prebuilt Docker images, set in `backend_prod_image` and `frontend_prod_image`.

For the sake of reproducibility, the images were built and pushed to the registry with the following commands:

```bash
docker build -t food-stock-manager-backend:0.1.0 ./backend
docker push alecanzian/food-stock-manager-backend:0.1.0

docker build -t food-stock-manager-frontend:0.1.0 ./frontend
docker push alecanzian/food-stock-manager-frontend:0.1.0

...

# Delete locally
docker image rm alecanzian/food-stock-manager-backend:0.1.0
docker image rm food-stock-manager-backend:0.1.0
```
To delete from your registry, go to the docker registry page and delete the tags.

The production images must be public, so Railway can pull them without credentials. Use any public registry, such as Docker Hub or GitHub Container Registry, and pin each image to a specific tag (for example `:0.1.0`) rather than `:latest`, so a new push can't change what's deployed.

## Usage

Run commands from the `terraform` directory:

```bash
terraform fmt        # format
terraform validate   # validate configuration
terraform init       # load providers
terraform plan       # show planned changes
terraform apply      # apply the plan
terraform output     # show environment URLs and IDs
```

## Environments

| Environment | Project name | Backend and frontend source | Purpose |
|---|---|---|---|
| `development` | `food-stock-manager-dev` | GitHub repo, branch `deploy/railway` | Staging and development |
| `production` | `food-stock-manager-prod` | Published Docker images | Production workloads |

## Troubleshooting

Known issues.

### Deployments fail on the first apply

Terraform doesn't report an error when a service fails to start, because it only creates the services in order. It doesn't wait for each service to be running before creating the next one. The deployments themselves have no ordering, so a service can start before the one it depends on is online:

- The frontend can start before the backend is ready.
- The backend can start before the database is accepting connections.

When this happens, the failing service shows an error in its deploy logs, and Railway's healthcheck reports it as unavailable. Once the dependency is online, redeploy the failed service from the Railway dashboard.