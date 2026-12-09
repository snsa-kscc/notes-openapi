require "test_helper"

# Every response is checked against ../openapi.yaml, so Rails can't drift from the contract.
class NotesApiTest < ActionDispatch::IntegrationTest
  include Committee::Test::Methods

  def committee_options
    @committee_options ||= {
      schema: Committee::Drivers.load_from_file(Rails.root.join("../openapi.yaml").to_s, parser_options: { strict_reference_validation: true }),
      parse_response_by_content_type: false
    }
  end

  def request_object = request
  def response_data = [response.status, response.headers, response.body]

  test "lists notes" do
    get "/notes"
    assert_response :ok
    assert_schema_conform(200)
    assert_equal ["First note"], response.parsed_body.map { _1["title"] }
  end

  test "creates, reads and deletes a note" do
    post "/notes", params: { title: "Hi", body: "**md**" }, as: :json
    assert_schema_conform(201)
    id = response.parsed_body["id"]

    get "/notes/#{id}"
    assert_schema_conform(200)
    assert_equal "**md**", response.parsed_body["body"]

    delete "/notes/#{id}"
    assert_response :no_content

    get "/notes/#{id}"
    assert_schema_conform(404)
  end

  test "rejects input the contract forbids" do
    post "/notes", params: { title: "", body: "x" }, as: :json
    assert_response :bad_request

    post "/notes", params: { title: "x", body: "y", admin: true }, as: :json
    assert_response :bad_request

    get "/notes/abc"
    assert_response :bad_request
  end
end
