if (
  location.protocol === 'http:' &&
  location.hostname === 'brainwave.davidtphung.com'
)
  location.replace(
    'https://brainwave.davidtphung.com' +
      location.pathname +
      location.search +
      location.hash,
  )
