Rails.application.routes.draw do
  resources :notes, only: %i[index show create destroy]
  get "up" => "rails/health#show", as: :rails_health_check
end
