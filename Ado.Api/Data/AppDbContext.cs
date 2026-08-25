using Microsoft.EntityFrameworkCore;
using Ado.Api.Models;

namespace Ado.Api.Data;

public class AppDbContext : DbContext
{
    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options) { }

    public DbSet<User> Users => Set<User>();
    public DbSet<Patient> Patients => Set<Patient>();
    public DbSet<Test> Tests => Set<Test>();
    public DbSet<Module> Modules => Set<Module>();
    public DbSet<Question> Questions => Set<Question>();
    public DbSet<QuestionOption> QuestionOptions => Set<QuestionOption>();
    public DbSet<TestResult> TestResults => Set<TestResult>();
    public DbSet<Answer> Answers => Set<Answer>();

    public DbSet<AnamnesisTemplate> AnamnesisTemplates => Set<AnamnesisTemplate>();
    public DbSet<AnamnesisQuestion> AnamnesisQuestions => Set<AnamnesisQuestion>();
    public DbSet<AnamnesisQuestionOption> AnamnesisQuestionOptions => Set<AnamnesisQuestionOption>();
    public DbSet<AnamnesisTemplateQuestion> AnamnesisTemplateQuestions => Set<AnamnesisTemplateQuestion>();
    public DbSet<AnamnesisModule> AnamnesisModules => Set<AnamnesisModule>();
    public DbSet<ModuleQuestion> ModuleQuestions => Set<ModuleQuestion>();
    public DbSet<AnamnesisRecord> AnamnesisRecords => Set<AnamnesisRecord>();
    public DbSet<AnamnesisAnswer> AnamnesisAnswers => Set<AnamnesisAnswer>();

    public DbSet<Firma> Firmas => Set<Firma>();

    public DbSet<Region> Regions => Set<Region>();
    public DbSet<Comuna> Comunas => Set<Comuna>();

    public DbSet<ClassificationTable> ClassificationTables => Set<ClassificationTable>();
    public DbSet<ClassificationRange> ClassificationRanges => Set<ClassificationRange>();

    public DbSet<ReportText> ReportTexts => Set<ReportText>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<Module>(e =>
        {
            e.HasIndex(m => new { m.TestId, m.Order });
            e.HasOne(m => m.Test)
                .WithMany(t => t.Modules)
                .HasForeignKey(m => m.TestId)
                .OnDelete(DeleteBehavior.Cascade);
        });

        modelBuilder.Entity<ModuleQuestion>(e =>
        {
            e.HasIndex(j => new { j.ModuleId, j.QuestionId }).IsUnique();
            e.HasOne(j => j.Module)
                .WithMany(m => m.ModuleQuestions)
                .HasForeignKey(j => j.ModuleId)
                .OnDelete(DeleteBehavior.Cascade);
            e.HasOne(j => j.Question)
                .WithMany(q => q.ModuleQuestions)
                .HasForeignKey(j => j.QuestionId)
                .OnDelete(DeleteBehavior.Cascade);
        });

        modelBuilder.Entity<QuestionOption>(e =>
        {
            e.HasOne(o => o.Question)
                .WithMany(q => q.Options)
                .HasForeignKey(o => o.QuestionId)
                .OnDelete(DeleteBehavior.Cascade);
        });

        modelBuilder.Entity<TestResult>(e =>
        {
            e.HasOne(r => r.Patient)
                .WithMany(p => p.TestResults)
                .HasForeignKey(r => r.PatientId)
                .OnDelete(DeleteBehavior.Cascade);
            e.HasOne(r => r.Test)
                .WithMany(t => t.TestResults)
                .HasForeignKey(r => r.TestId)
                .OnDelete(DeleteBehavior.NoAction);
            e.HasOne(r => r.Evaluator)
                .WithMany()
                .HasForeignKey(r => r.EvaluatorId)
                .OnDelete(DeleteBehavior.SetNull);
        });

        modelBuilder.Entity<Firma>(e =>
        {
            e.HasOne(f => f.TestResult)
                .WithMany(r => r.Firmas)
                .HasForeignKey(f => f.TestResultId)
                .OnDelete(DeleteBehavior.Cascade);
        });

        modelBuilder.Entity<Answer>(e =>
        {
            e.HasIndex(a => new { a.TestResultId, a.QuestionId }).IsUnique();
            e.HasOne(a => a.TestResult)
                .WithMany(r => r.Answers)
                .HasForeignKey(a => a.TestResultId)
                .OnDelete(DeleteBehavior.Cascade);
            e.HasOne(a => a.Question)
                .WithMany(q => q.Answers)
                .HasForeignKey(a => a.QuestionId)
                .OnDelete(DeleteBehavior.NoAction);
        });

        modelBuilder.Entity<AnamnesisTemplateQuestion>(e =>
        {
            e.HasIndex(j => new { j.TemplateId, j.QuestionId }).IsUnique();
            e.HasOne(j => j.Template)
                .WithMany(t => t.TemplateQuestions)
                .HasForeignKey(j => j.TemplateId)
                .OnDelete(DeleteBehavior.Cascade);
            e.HasOne(j => j.Question)
                .WithMany(q => q.TemplateQuestions)
                .HasForeignKey(j => j.QuestionId)
                .OnDelete(DeleteBehavior.Cascade);
            e.HasOne(j => j.Module)
                .WithMany(m => m.TemplateQuestions)
                .HasForeignKey(j => j.ModuleId)
                .OnDelete(DeleteBehavior.SetNull);
        });

        modelBuilder.Entity<AnamnesisModule>(e =>
        {
            e.HasIndex(m => new { m.AnamnesisTemplateId, m.Order });
            e.HasOne(m => m.AnamnesisTemplate)
                .WithMany(t => t.Modules)
                .HasForeignKey(m => m.AnamnesisTemplateId)
                .OnDelete(DeleteBehavior.Cascade);
        });

        modelBuilder.Entity<AnamnesisQuestionOption>(e =>
        {
            e.HasOne(o => o.Question)
                .WithMany(q => q.Options)
                .HasForeignKey(o => o.QuestionId)
                .OnDelete(DeleteBehavior.Cascade);
        });

        modelBuilder.Entity<AnamnesisRecord>(e =>
        {
            e.HasIndex(r => r.PatientId).IsUnique();
            e.HasOne(r => r.Patient)
                .WithMany(p => p.AnamnesisRecords)
                .HasForeignKey(r => r.PatientId)
                .OnDelete(DeleteBehavior.Cascade);
            e.HasOne(r => r.Template)
                .WithMany(t => t.Records)
                .HasForeignKey(r => r.TemplateId)
                .OnDelete(DeleteBehavior.NoAction);
        });

        modelBuilder.Entity<AnamnesisAnswer>(e =>
        {
            e.HasIndex(a => new { a.RecordId, a.QuestionId }).IsUnique();
            e.HasOne(a => a.Record)
                .WithMany(r => r.Answers)
                .HasForeignKey(a => a.RecordId)
                .OnDelete(DeleteBehavior.Cascade);
            e.HasOne(a => a.Question)
                .WithMany(q => q.Answers)
                .HasForeignKey(a => a.QuestionId)
                .OnDelete(DeleteBehavior.NoAction);
        });

        modelBuilder.Entity<Patient>(e =>
        {
            e.HasOne(p => p.Region)
                .WithMany()
                .HasForeignKey(p => p.RegionId)
                .OnDelete(DeleteBehavior.SetNull);
            e.HasOne(p => p.Comuna)
                .WithMany(c => c.Patients)
                .HasForeignKey(p => p.ComunaId)
                .OnDelete(DeleteBehavior.SetNull);
        });

        modelBuilder.Entity<Comuna>(e =>
        {
            e.HasOne(c => c.Region)
                .WithMany(r => r.Comunas)
                .HasForeignKey(c => c.RegionId)
                .OnDelete(DeleteBehavior.Cascade);
        });

        modelBuilder.Entity<ClassificationRange>(e =>
        {
            e.HasOne(r => r.Table)
                .WithMany(t => t.Ranges)
                .HasForeignKey(r => r.ClassificationTableId)
                .OnDelete(DeleteBehavior.Cascade);
        });

        modelBuilder.Entity<Test>(e =>
        {
            e.HasOne(t => t.ClassificationTable)
                .WithMany(ct => ct.Tests)
                .HasForeignKey(t => t.ClassificationTableId)
                .OnDelete(DeleteBehavior.SetNull);
        });

        modelBuilder.Entity<ReportText>(e =>
        {
            e.HasIndex(r => new { r.Code, r.Value }).IsUnique();
        });
    }
}
