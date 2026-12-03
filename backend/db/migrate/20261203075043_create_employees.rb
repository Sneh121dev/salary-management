class CreateEmployees < ActiveRecord::Migration[8.1]
  def change
    enable_extension "pg_trgm"

    create_table :employees do |t|
      t.string :full_name, null: false, limit: 120
      t.string :email, null: false
      t.string :job_title, null: false
      t.string :department, null: false
      t.string :country_code, null: false, limit: 2
      t.string :currency, null: false, limit: 3
      t.decimal :annual_salary, null: false, precision: 14, scale: 2
      t.date :hire_date, null: false

      t.timestamps
    end

    add_index :employees, :email, unique: true
    # Filters and insight groupings
    add_index :employees, %i[country_code job_title]
    add_index :employees, :department
    add_index :employees, :job_title
    # Sorting
    add_index :employees, :full_name
    add_index :employees, :annual_salary
    add_index :employees, :hire_date
    # Substring search on name / email (ILIKE '%term%')
    add_index :employees, :full_name, using: :gin, opclass: :gin_trgm_ops, name: "index_employees_on_full_name_trgm"
    add_index :employees, :email, using: :gin, opclass: :gin_trgm_ops, name: "index_employees_on_email_trgm"

    add_check_constraint :employees, "annual_salary > 0", name: "annual_salary_positive"
  end
end
