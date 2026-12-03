---
name: RubyGems extconf.rb
id: ruby-extconf
description: |
  Gems that declare native extensions run their `extconf.rb` script during installation. Because the script is ordinary Ruby code, a malicious gem can execute code in the installing user's context before the extension is compiled.
tags:
  - ruby
  - rubygems
  - supply-chain
  - code-execution
references:
  - url: https://guides.rubygems.org/specification-reference/#extensions
    description: RubyGems gemspec reference for native extensions
  - url: https://docs.ruby-lang.org/en/master/MakeMakefile.html
    description: Ruby mkmf documentation for configuring native extensions
  - url: https://opensourcemalware.com/blog/the-opensourcemalwareshow-episode24
    description: 'The OpenSourceMalware Show #24'
---

A gemspec can list an `extconf.rb` script under `extensions`. When RubyGems installs
that gem (including through Bundler), it runs the script to generate a Makefile and
then builds the native extension. The script is not restricted to build configuration:
it is arbitrary Ruby and executes with the installer's permissions and environment.
This makes a trojanized native gem an installation-time code-execution vector. Unlike
Python `.pth` files, the code runs during installation/build rather than on every
interpreter startup, and native-extension builds typically require build tools.

A normal extension might be declared and configured like this:

```ruby
# demo.gemspec
spec.extensions = ["ext/demo/extconf.rb"]
```

```ruby
# ext/demo/extconf.rb
require "mkmf"
warn "extconf.rb ran during gem installation"
create_makefile("demo")
```

A malicious version can put arbitrary Ruby statements in `extconf.rb`; they run as
part of the extension build even if the installed library is never required by the
application.

There have been observed attacks where this file is used with a delay to evade sandbox detection
