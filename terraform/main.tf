terraform {
  required_providers {
    docker = {
      source  = "kreuzwerker/docker"
      version = "4.7.0"
    }
  }
}

provider "docker" {
  host = "unix:///var/run/docker.sock"
}

resource "docker_network" "polaris_network" {
  name   = "polaris-devops-network"
  driver = "bridge"

  labels {
    label = "project"
    value = "polaris-devops"
  }

  labels {
    label = "managed_by"
    value = "terraform"
  }
}

output "network_name" {
  value = docker_network.polaris_network.name
}

output "network_id" {
  value = docker_network.polaris_network.id
}
