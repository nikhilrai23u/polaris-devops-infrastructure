file { '/home/nikhil/projects/polaris-devops/polaris-runtime.env':
  ensure => file,
  owner  => 'nikhil',
  group  => 'nikhil',
  mode   => '0600',
}
