namespace :db do
  desc "Seed demo data only when there are no employees (safe to run on every deploy)"
  task seed_if_empty: :environment do
    if Employee.exists?
      puts "Employees present; skipping seed"
    else
      Rake::Task["db:seed"].invoke
    end
  end
end
