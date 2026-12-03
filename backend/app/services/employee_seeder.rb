# Generates realistic, deterministic employee data (fixed random seed).
# Salaries are drawn from a USD band per job title, scaled by a country pay
# factor and stored in local currency, rounded the way HR would quote them.
class EmployeeSeeder
  BATCH_SIZE = 1_000
  FIRST_HIRE_DATE = Date.new(2012, 1, 1)
  HIRE_DATE_SPAN_DAYS = (Date.new(2026, 6, 30) - FIRST_HIRE_DATE).to_i + 1

  # code => [headcount weight, pay level relative to US]
  COUNTRIES = {
    "US" => [ 30, 1.00 ], "IN" => [ 20, 0.28 ], "GB" => [ 10, 0.75 ], "DE" => [ 8, 0.80 ],
    "CA" => [ 6, 0.78 ], "FR" => [ 5, 0.70 ], "NL" => [ 4, 0.78 ], "AU" => [ 4, 0.82 ],
    "SG" => [ 4, 0.85 ], "JP" => [ 3, 0.62 ], "BR" => [ 3, 0.32 ], "MX" => [ 3, 0.30 ]
  }.freeze

  # department => [weight, { job title => [min USD, max USD] }]
  DEPARTMENTS = {
    "Engineering" => [ 30, {
      "Software Engineer" => [ 95_000, 140_000 ], "Senior Software Engineer" => [ 135_000, 185_000 ],
      "Staff Engineer" => [ 180_000, 240_000 ], "Engineering Manager" => [ 170_000, 230_000 ],
      "QA Engineer" => [ 75_000, 110_000 ], "DevOps Engineer" => [ 105_000, 155_000 ]
    } ],
    "Sales" => [ 18, {
      "Sales Development Representative" => [ 50_000, 70_000 ], "Account Executive" => [ 80_000, 125_000 ],
      "Sales Manager" => [ 120_000, 170_000 ]
    } ],
    "Customer Support" => [ 14, {
      "Support Specialist" => [ 42_000, 60_000 ], "Senior Support Specialist" => [ 58_000, 78_000 ],
      "Support Manager" => [ 85_000, 115_000 ]
    } ],
    "Marketing" => [ 10, {
      "Marketing Specialist" => [ 60_000, 85_000 ], "Product Marketing Manager" => [ 110_000, 150_000 ],
      "Content Writer" => [ 55_000, 75_000 ]
    } ],
    "Product" => [ 8, {
      "Product Manager" => [ 125_000, 170_000 ], "Senior Product Manager" => [ 160_000, 210_000 ],
      "Product Designer" => [ 100_000, 145_000 ]
    } ],
    "Finance" => [ 7, {
      "Accountant" => [ 60_000, 85_000 ], "Financial Analyst" => [ 75_000, 105_000 ],
      "Finance Manager" => [ 115_000, 155_000 ]
    } ],
    "Human Resources" => [ 6, {
      "HR Generalist" => [ 55_000, 78_000 ], "Recruiter" => [ 60_000, 90_000 ], "HR Manager" => [ 95_000, 130_000 ]
    } ],
    "Operations" => [ 7, {
      "Operations Analyst" => [ 60_000, 85_000 ], "Office Manager" => [ 50_000, 70_000 ],
      "Operations Manager" => [ 95_000, 135_000 ]
    } ]
  }.freeze

  FIRST_NAMES = {
    "US" => %w[James Mary Robert Patricia John Jennifer Michael Linda David Elizabeth William Susan Chris Jessica Daniel Sarah Matthew Emily Anthony Ashley Mark Amanda Steven Melissa Andrew Nicole Joshua Stephanie Kevin Rebecca Brian Laura Ryan Rachel Jason Megan Eric Lauren Tyler Hannah Brandon Olivia Nathan Samantha Justin Natalie],
    "CA" => %w[Liam Olivia Noah Emma Ethan Charlotte Lucas Amelia Logan Ava Owen Chloe],
    "GB" => %w[Oliver Amelia George Isla Harry Ava Jack Mia Charlie Grace Thomas Sophie James Emily William Lucy Henry Ella Oscar Freya Alfie Poppy Samuel Evie Edward Charlotte Daniel Hannah],
    "AU" => %w[Jack Charlotte William Olivia Lachlan Mia Cooper Ruby Hunter Isla],
    "IN" => %w[Aarav Priya Vihaan Ananya Arjun Diya Rohan Isha Karan Sneha Rahul Pooja Aditya Kavya Siddharth Neha Vikram Meera Nikhil Shreya Varun Anjali Manish Divya Abhishek Ritu Harsh Nisha Kunal Swati Gaurav Tanvi Ajay Lakshmi Suresh Deepika Pranav Aishwarya Yash Riya Akash Simran Vivek Kavita],
    "DE" => %w[Lukas Anna Leon Mia Finn Lena Jonas Lea Paul Hannah Felix Laura],
    "FR" => %w[Louis Emma Gabriel Jade Arthur Louise Hugo Alice Jules Chloé Lucas Léa],
    "NL" => %w[Daan Emma Sem Julia Lucas Tess Levi Sophie Finn Anna],
    "SG" => %w[Wei Hui Jun Min Ethan Chloe Ryan Rachel Darren Grace],
    "JP" => %w[Haruto Yui Sota Hina Yuto Aoi Riku Sakura Kaito Yuna],
    "BR" => %w[Miguel Alice Arthur Sophia Heitor Helena Davi Valentina Bernardo Laura],
    "MX" => %w[Santiago Sofía Mateo Valentina Diego Regina Emiliano Camila Leonardo Ximena]
  }.freeze

  LAST_NAMES = {
    "US" => %w[Smith Johnson Williams Brown Jones Garcia Miller Davis Wilson Anderson Taylor Thomas Moore Martin Jackson White Harris Thompson Clark Lewis Robinson Walker Young Allen King Wright Scott Green Baker Adams Nelson Hill Campbell Mitchell Carter Roberts Phillips Evans Turner Parker Collins Edwards],
    "CA" => %w[Tremblay Gagnon Roy Smith Brown Wilson MacDonald Martin Campbell Lee],
    "GB" => %w[Smith Jones Taylor Brown Williams Wilson Evans Davies Thomas Roberts Walker Johnson Wright Robinson Thompson White Hughes Edwards Green Hall Wood Harris Lewis Martin Jackson Clarke],
    "AU" => %w[Smith Jones Williams Brown Wilson Taylor Nguyen Johnson Martin White],
    "IN" => %w[Sharma Verma Patel Gupta Singh Kumar Reddy Iyer Nair Mehta Joshi Rao Das Chopra Agarwal Bhat Banerjee Chatterjee Desai Ghosh Jain Kapoor Khan Malhotra Menon Mishra Naidu Pillai Saxena Shah Sinha Tiwari Trivedi Yadav Kulkarni Pandey Bose Arora],
    "DE" => %w[Müller Schmidt Schneider Fischer Weber Meyer Wagner Becker Schulz Hoffmann],
    "FR" => %w[Martin Bernard Dubois Thomas Robert Richard Petit Durand Leroy Moreau],
    "NL" => %w[deJong Jansen deVries vanDijk Bakker Visser Smit Meijer Mulder Bos],
    "SG" => %w[Tan Lim Lee Ng Ong Wong Goh Chua Chan Koh],
    "JP" => %w[Sato Suzuki Takahashi Tanaka Watanabe Ito Yamamoto Nakamura Kobayashi Kato],
    "BR" => %w[Silva Santos Oliveira Souza Rodrigues Ferreira Alves Pereira Lima Gomes],
    "MX" => %w[Hernández García Martínez López González Pérez Rodríguez Sánchez Ramírez Flores]
  }.freeze

  def initialize(count: 10_000, seed: 42)
    @count = count
    @random = Random.new(seed)
  end

  def call
    Employee.transaction do
      Employee.delete_all
      now = Time.current
      @count.times.each_slice(BATCH_SIZE) do |indexes|
        Employee.insert_all!(indexes.map { |i| build_row(i + 1).merge(created_at: now, updated_at: now) })
      end
    end
    @count
  end

  private

  def build_row(number)
    code = weighted(COUNTRIES.transform_values(&:first))
    country = Country.find(code)
    department = weighted(DEPARTMENTS.transform_values(&:first))
    titles = DEPARTMENTS.fetch(department).last
    job_title = titles.keys[@random.rand(titles.size)]
    first = pick(FIRST_NAMES.fetch(code))
    last = pick(LAST_NAMES.fetch(code))

    {
      full_name: "#{first} #{last.gsub(/(?<=[a-z])(?=[A-Z])/, ' ')}",
      email: "#{transliterate(first)}.#{transliterate(last)}.#{number}@acme.example",
      job_title:,
      department:,
      country_code: code,
      currency: country.currency,
      annual_salary: local_salary(titles.fetch(job_title), COUNTRIES.fetch(code).last, country),
      hire_date: FIRST_HIRE_DATE + @random.rand(HIRE_DATE_SPAN_DAYS)
    }
  end

  def local_salary((min_usd, max_usd), pay_level, country)
    usd = min_usd + @random.rand * (max_usd - min_usd)
    local = usd * pay_level / country.usd_rate
    step = local >= 1_000_000 ? 10_000 : 500
    ((local / step).round * step).to_d
  end

  def weighted(weights)
    roll = @random.rand(weights.values.sum)
    weights.each do |key, weight|
      return key if roll < weight
      roll -= weight
    end
  end

  def pick(list)
    list[@random.rand(list.size)]
  end

  def transliterate(name)
    I18n.transliterate(name).downcase.gsub(/[^a-z]/, "")
  end
end
