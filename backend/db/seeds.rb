# Generates 10,000 deterministic employees (fixed random seed).
#   bin/rails db:seed                 # 10,000 employees
#   SEED_COUNT=500 bin/rails db:seed  # custom size
count = Integer(ENV.fetch("SEED_COUNT", 10_000))
started = Process.clock_gettime(Process::CLOCK_MONOTONIC)
EmployeeSeeder.new(count:).call
elapsed = Process.clock_gettime(Process::CLOCK_MONOTONIC) - started
puts "Seeded #{count} employees in #{elapsed.round(2)}s"
