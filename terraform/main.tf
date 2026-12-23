provider "railway" {
  token = var.railway_token
}

resource "railway_project" "this" {
  for_each     = var.environments
  name         = "food-stock-manager-${each.key}"
  workspace_id = var.workspace_id

  default_environment = {
    name = each.value
  }
}