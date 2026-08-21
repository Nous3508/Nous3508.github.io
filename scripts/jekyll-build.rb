# frozen_string_literal: true

# Ruby's Dir glob can return an empty list inside some OneDrive directories on
# Windows even though Dir.entries sees the files. Jekyll 3.10 relies on globbing
# to load its internal modules, so add a narrow fallback for `directory/*.rb`.
ENV['BUNDLE_GEMFILE'] ||= File.expand_path('../Gemfile', __dir__)
require 'bundler/setup'

class << Dir
  alias_method :nous_original_glob, :[]

  def [](*patterns, **options)
    matches = nous_original_glob(*patterns, **options)
    return matches unless matches.empty? && patterns.length == 1

    pattern = patterns.first.to_s
    return matches unless pattern.end_with?('/*.rb')

    directory = pattern.delete_suffix('/*.rb')
    return matches unless File.directory?(directory)

    entries(directory)
      .select { |entry| entry.end_with?('.rb') }
      .sort
      .map { |entry| File.join(directory, entry) }
  end
end

require 'jekyll'

config = Jekyll.configuration({
  'source' => File.expand_path('..', __dir__),
  'destination' => File.expand_path('../_site', __dir__)
})
Jekyll::Site.new(config).process
