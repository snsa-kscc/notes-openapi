# Implements the /notes paths in ../openapi.yaml. Request shapes are already
# validated by Committee (config/application.rb) before an action runs.
class NotesController < ApplicationController
  rescue_from ActiveRecord::RecordNotFound do
    render json: { error: "not_found" }, status: :not_found
  end

  def index
    notes = Note.order(created_at: :desc).select(:id, :title, :created_at)
    render json: notes.map { |n| summary(n) }
  end

  def show
    render json: full(Note.find(params[:id]))
  end

  def create
    note = Note.new(params.permit(:title, :body))
    if note.save
      render json: full(note), status: :created
    else
      render json: { error: "validation_failed", details: note.errors.to_hash }, status: :unprocessable_content
    end
  end

  def destroy
    Note.find(params[:id]).destroy!
    head :no_content
  end

  private

  def summary(note) = { id: note.id, title: note.title, created_at: note.created_at.iso8601 }
  def full(note) = summary(note).merge(body: note.body)
end
