class Note < ApplicationRecord
  # Mirrors NewNote in ../openapi.yaml. Committee rejects bad input at the edge;
  # these keep the database correct for any other writer (console, jobs, seeds).
  validates :title, presence: true, length: { maximum: 200 }
  validates :body, presence: true, length: { maximum: 100_000 }
end
