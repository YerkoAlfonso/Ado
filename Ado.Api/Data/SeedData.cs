using Microsoft.EntityFrameworkCore;
using Ado.Api.Models;

namespace Ado.Api.Data;

public static class SeedData
{
    public static async Task InitializeAsync(IServiceProvider serviceProvider)
    {
        using var scope = serviceProvider.CreateScope();
        var context = scope.ServiceProvider.GetRequiredService<AppDbContext>();

        await context.Database.MigrateAsync();

        if (await context.Tests.AnyAsync())
            return;

        var testId = Guid.NewGuid();
        var mod1Id = Guid.NewGuid();
        var mod2Id = Guid.NewGuid();
        var mod3Id = Guid.NewGuid();

        var test = new Test
        {
            Id = testId,
            Name = "ADOS-2",
            Description = "Escala de Observación para el Diagnóstico del Autismo - 2da Edición. Evalúa comunicación, interacción social y conductas repetitivas.",
            CreatedAt = new DateTime(2025, 1, 1)
        };

        var modules = new List<Module>
        {
            new() { Id = mod1Id, TestId = testId, Name = "Lenguaje y comunicación", Description = "Evaluación de la comunicación expresiva y receptiva", Order = 1 },
            new() { Id = mod2Id, TestId = testId, Name = "Interacción social", Description = "Evaluación de la interacción social y atención conjunta", Order = 2 },
            new() { Id = mod3Id, TestId = testId, Name = "Conductas repetitivas", Description = "Evaluación de intereses sensoriales y comportamientos estereotipados", Order = 3 }
        };

        context.Tests.Add(test);
        context.Modules.AddRange(modules);

        var questionDefs = new (string Code, string Title, string Description, Guid ModuleId, int Order, (int Value, string Label)[] Options)[]
        {
            // Mod 1
            ("A-1", "Complejidad del lenguaje expresivo espontáneo", "Este ítem codifica la complejidad del lenguaje expresivo espontáneo que se produjo durante la sesión.", mod1Id, 1, new[] {
                (0, "Uso regular de verbalizaciones de dos o más palabras"),
                (1, "Solo uso ocasional de frases; en general palabras sueltas"),
                (2, "Solo se reconocen palabras sueltas o aproximaciones de palabras; debe utilizar por lo menos cinco palabras distintas a lo largo de la sesión"),
                (3, "Por lo menos una palabra o aproximación de palabra, pero menos de cinco palabras dichas durante la sesión"),
                (4, "No hay uso espontáneo de palabras ni aproximaciones de palabras") }),
            ("A-2", "Frecuencia de las vocalizaciones espontáneas dirigidas a otros", "Evalúa la frecuencia con que el evaluado dirige vocalizaciones hacia el familiar o el cuidador durante la sesión.", mod1Id, 2, new[] {
                (0, "El evaluado dirige vocalizaciones hacia el familiar o el cuidador en varios contextos pragmáticos"),
                (1, "El evaluado dirige vocalizaciones hacia el familiar o el cuidador en sólo un contexto pragmático"),
                (2, "El evaluado dirige una vocalización al familiar de manera inconsistente en pocos contextos"),
                (3, "El evaluado no dirige vocalizaciones nunca o casi nunca al familiar, al examinador o al cuidador") }),
            ("A-3", "Entonación de las vocalizaciones o verbalizaciones", "Evalúa la entonación y prosodia del evaluado durante la sesión.", mod1Id, 3, new[] {
                (0, "El evaluado evidencia entonación normal, con variaciones de tono y sin peculiaridades"),
                (1, "El evaluado presenta poca variación de timbre o tono"),
                (2, "El evaluado evidencia entonación rara o acento inapropiado"),
                (8, "No hay suficientes vocalizaciones para poder evaluar la entonación") }),
            ("A-5", "Uso estereotipado o idiosincrásico de palabras o frases", "Evalúa la presencia de lenguaje estereotipado o idiosincrásico.", mod1Id, 4, new[] {
                (0, "El evaluado no realiza palabras o frases estereotipadas ni idiosincrásicas durante la situación de evaluación"),
                (1, "El evaluado utiliza algunas frases o palabras de forma repetitiva, pero no afecta la situación comunicativa"),
                (2, "El evaluado utiliza vocalizaciones estereotipadas, palabras o frases extrañas, lo que afecta parcialmente la comunicación"),
                (3, "El lenguaje del evaluado se caracteriza por un habla extraña y estereotipada, lo que se mantiene a lo largo de toda la situación de evaluación"),
                (8, "El lenguaje es demasiado limitado para poder evaluar este ítem") }),
            ("A-7", "Señalar", "Evalúa la capacidad del evaluado para señalar con el dedo índice.", mod1Id, 5, new[] {
                (0, "El usuario señala con el dedo índice para mostrar una referencia dirigida visualmente a un objeto"),
                (1, "El usuario señala para referirse a objetos o expresar interés, pero el señalamiento no es tan consistente"),
                (2, "El usuario señala sin coordinación entre la mirada y vocalizaciones, además de carecer de propósito para expresar"),
                (3, "El usuario no señala") }),
            ("A-8", "Gestos", "Evalúa el uso de gestos por parte del evaluado durante la sesión.", mod1Id, 6, new[] {
                (0, "El evaluado utiliza varios gestos descriptivos de carácter típico o idiosincrásicos y altamente comunicativos"),
                (1, "El evaluado utiliza algunos gestos descriptivos, los que son limitados en variabilidad, en el contexto y en intensidad"),
                (2, "No presenta uso de gestos descriptivos convencionales, instrumentales o emocionales"),
                (8, "Ninguna de las anteriores") }),
            // Mod 2
            ("B-1", "Contacto visual inusual", "Evalúa la calidad y frecuencia del contacto visual del evaluado.", mod2Id, 1, new[] {
                (0, "El evaluado presenta mirada apropiada, la que se caracteriza por ser inequívoca, flexible, modulada socialmente"),
                (1, "El evaluado dirige algunas o pocas expresiones faciales al examinador, al familiar o al cuidador"),
                (2, "El evaluado no dirige expresiones faciales al examinador o familiar") }),
            ("B-3", "Expresiones faciales dirigidas a otros", "Evalúa el uso de expresiones faciales dirigidas a otras personas.", mod2Id, 2, new[] {
                (0, "El evaluado dirige diversas expresiones faciales adecuadas al examinador o al familiar con intención de comunicar estados emocionales"),
                (1, "El evaluado dirige algunas o pocas expresiones faciales al examinador, al familiar o al cuidador"),
                (2, "El evaluado no dirige expresiones faciales al examinador o familiar") }),
            ("B-4", "Integración de la mirada y otras conductas durante las iniciaciones sociales", "Evalúa cómo integra el contacto visual con otras conductas.", mod2Id, 3, new[] {
                (0, "El evaluado utiliza eficientemente el contacto visual, junto con palabras o vocalizaciones para evidenciar una intención social"),
                (1, "El evaluado utiliza el contacto visual y otras estrategias lingüísticas para comunicar una intención social"),
                (2, "El evaluado utiliza el contacto visual u otras estrategias lingüísticas para comunicar una intención social"),
                (3, "El evaluado no utiliza ni contacto visual ni otras estrategias para comunicar intención social") }),
            ("B-5", "Disfrute compartido durante la interacción", "Evalúa el nivel de disfrute durante la interacción.", mod2Id, 4, new[] {
                (0, "El evaluado da muestra clara de disfrute, las que son adecuadas al contexto durante la situación de evaluación"),
                (1, "El evaluado evidencia disfrute limitado de la situación de evaluación"),
                (2, "El evaluado muestra escaso o nulo disfrute de la interacción con el examinador") }),
            ("B-9", "Mostrar", "Evalúa si el evaluado muestra espontáneamente juguetes u objetos.", mod2Id, 5, new[] {
                (0, "El evaluado muestra espontáneamente juguetes u objetos durante la evaluación manteniendo contacto visual"),
                (1, "El evaluado muestra juguetes u objetos de manera parcial e inconsistente"),
                (2, "El evaluado no muestra objetos a otras personas") }),
            ("B-10", "Iniciación espontánea de la atención conjunta", "Evalúa la capacidad de iniciar atención conjunta.", mod2Id, 6, new[] {
                (0, "El evaluado utiliza el contacto visual integradamente para dirigir la atención de un adulto hacia un objeto"),
                (1, "El evaluado hace un intento por establecer la atención conjunta con un adulto, pero no logra coordinar la mirada"),
                (2, "El evaluado no muestra una intención de establecer atención conjunta") }),
            ("B-11", "Respuesta a la atención conjunta", "Evalúa cómo responde a intentos de atención conjunta.", mod2Id, 7, new[] {
                (0, "El evaluado logra dirigir su atención en función del interés del examinador"),
                (1, "El evaluado sigue la acción del señalar del examinador"),
                (2, "El evaluado no sigue la mirada del examinador ni la acción de señalar"),
                (3, "El evaluado no se orienta hacia el objeto, independiente del interés del examinador") }),
            ("B-12", "Características de las iniciaciones sociales", "Evalúa las características de las iniciaciones sociales.", mod2Id, 8, new[] {
                (0, "El evaluado hace uso efectivo de diversas formas verbales y no verbales para realizar iniciaciones sociales"),
                (1, "El evaluado realiza iniciaciones sociales especialmente para demandas personales o relacionados con los propios intereses"),
                (2, "El evaluado realiza iniciaciones sociales inadecuadas, las que carecen de integración en el contexto"),
                (3, "El evaluado no realiza iniciaciones sociales durante la situación de evaluación") }),
            // Mod 3
            ("D-1", "Interés sensorial inusual en los materiales de juego o en las personas", "Evalúa la presencia de intereses sensoriales inusuales.", mod3Id, 1, new[] {
                (0, "El evaluado no presenta intereses sensoriales inusuales ni comportamientos de búsqueda sensorial"),
                (1, "Durante la situación de evaluación, el evaluado evidencia un solo caso de interés sensorial inusual"),
                (2, "Durante la situación de evaluación, el evaluado evidencia dos casos de interés sensorial inusual"),
                (3, "Durante la situación de evaluación, el evaluado evidencia frecuentemente intereses sensoriales inusuales") }),
            ("D-2", "Manierismos de manos y dedos y otros manierismos complejos", "Evalúa la presencia de manierismos inusuales o repetitivos.", mod3Id, 2, new[] {
                (0, "El evaluado no evidencia la presencia de manierismos de manos, dedos o de cualquier extremidad del cuerpo"),
                (1, "El evaluado evidencia escasos manierismos inusuales o repetitivos de manos y dedos"),
                (2, "Se observa la presencia de movimientos rápidos y retorcidos de manos, dedos u otra extremidad del cuerpo"),
                (3, "Se observa la presencia frecuente de manierismos de manos, dedos u otra extremidad del cuerpo") }),
            ("D-4", "Interés inusualmente repetitivos o comportamientos estereotipados", "Evalúa la presencia de intereses repetitivos y comportamientos estereotipados.", mod3Id, 3, new[] {
                (0, "El evaluado no evidencia intereses repetitivos ni estereotipados durante la evaluación"),
                (1, "El evaluado evidencia la presencia de un interés o comportamiento repetitivo e inusual. No interfiere en la evaluación"),
                (2, "El evaluado evidencia intereses y comportamientos repetitivos y estereotipados que interfieren con la evaluación"),
                (3, "El evaluado evidencia gran cantidad de intereses y comportamientos repetitivos y estereotipados") })
        };

        var questions = new List<Question>();
        var moduleJunctions = new List<ModuleQuestion>();
        var questionOptions = new List<QuestionOption>();

        foreach (var def in questionDefs)
        {
            var qId = Guid.NewGuid();
            questions.Add(new Question
            {
                Id = qId,
                Code = def.Code,
                Title = def.Title,
                Description = def.Description
            });
            moduleJunctions.Add(new ModuleQuestion
            {
                Id = Guid.NewGuid(),
                ModuleId = def.ModuleId,
                QuestionId = qId,
                Order = def.Order
            });
            foreach (var opt in def.Options)
                questionOptions.Add(new QuestionOption { Id = Guid.NewGuid(), QuestionId = qId, Value = opt.Value, Label = opt.Label });
        }

        context.Questions.AddRange(questions);
        context.ModuleQuestions.AddRange(moduleJunctions);
        context.QuestionOptions.AddRange(questionOptions);

        var defaultPassword = BCrypt.Net.BCrypt.HashPassword("admin123");
        var adminUser = new User
        {
            Id = Guid.NewGuid(),
            Rut = "11.111.111-1",
            Nombre = "Admin",
            ApellidoPaterno = "Sistema",
            ApellidoMaterno = "",
            Cargo = "Administrador",
            Email = "admin@ado.com",
            PasswordHash = defaultPassword,
            CreatedAt = new DateTime(2025, 1, 1)
        };
        context.Users.Add(adminUser);

        if (!await context.Regions.AnyAsync())
        {
            var regions = new List<Region>
            {
                new() { Id = Guid.NewGuid(), Code = "AP", Name = "Arica y Parinacota" },
                new() { Id = Guid.NewGuid(), Code = "TA", Name = "Tarapacá" },
                new() { Id = Guid.NewGuid(), Code = "AN", Name = "Antofagasta" },
                new() { Id = Guid.NewGuid(), Code = "AT", Name = "Atacama" },
                new() { Id = Guid.NewGuid(), Code = "CO", Name = "Coquimbo" },
                new() { Id = Guid.NewGuid(), Code = "VA", Name = "Valparaíso" },
                new() { Id = Guid.NewGuid(), Code = "RM", Name = "Metropolitana de Santiago" },
                new() { Id = Guid.NewGuid(), Code = "LI", Name = "Libertador Gral. Bernardo O'Higgins" },
                new() { Id = Guid.NewGuid(), Code = "ML", Name = "Maule" },
                new() { Id = Guid.NewGuid(), Code = "NB", Name = "Ñuble" },
                new() { Id = Guid.NewGuid(), Code = "BI", Name = "Biobío" },
                new() { Id = Guid.NewGuid(), Code = "AR", Name = "Araucanía" },
                new() { Id = Guid.NewGuid(), Code = "LR", Name = "Los Ríos" },
                new() { Id = Guid.NewGuid(), Code = "LL", Name = "Los Lagos" },
                new() { Id = Guid.NewGuid(), Code = "AI", Name = "Aisén del Gral. Carlos Ibáñez del Campo" },
                new() { Id = Guid.NewGuid(), Code = "MA", Name = "Magallanes y de la Antártica Chilena" }
            };
            context.Regions.AddRange(regions);

            var regionMap = regions.ToDictionary(r => r.Code, r => r.Id);

            var comunas = new List<Comuna>
            {
                // AP
                new() { Id = Guid.NewGuid(), Name = "Arica", RegionId = regionMap["AP"] },
                new() { Id = Guid.NewGuid(), Name = "Camarones", RegionId = regionMap["AP"] },
                new() { Id = Guid.NewGuid(), Name = "General Lagos", RegionId = regionMap["AP"] },
                new() { Id = Guid.NewGuid(), Name = "Putre", RegionId = regionMap["AP"] },
                // TA
                new() { Id = Guid.NewGuid(), Name = "Alto Hospicio", RegionId = regionMap["TA"] },
                new() { Id = Guid.NewGuid(), Name = "Camiña", RegionId = regionMap["TA"] },
                new() { Id = Guid.NewGuid(), Name = "Colchane", RegionId = regionMap["TA"] },
                new() { Id = Guid.NewGuid(), Name = "Huara", RegionId = regionMap["TA"] },
                new() { Id = Guid.NewGuid(), Name = "Iquique", RegionId = regionMap["TA"] },
                new() { Id = Guid.NewGuid(), Name = "Pica", RegionId = regionMap["TA"] },
                new() { Id = Guid.NewGuid(), Name = "Pozo Almonte", RegionId = regionMap["TA"] },
                // AN
                new() { Id = Guid.NewGuid(), Name = "Antofagasta", RegionId = regionMap["AN"] },
                new() { Id = Guid.NewGuid(), Name = "Calama", RegionId = regionMap["AN"] },
                new() { Id = Guid.NewGuid(), Name = "María Elena", RegionId = regionMap["AN"] },
                new() { Id = Guid.NewGuid(), Name = "Mejillones", RegionId = regionMap["AN"] },
                new() { Id = Guid.NewGuid(), Name = "Ollagüe", RegionId = regionMap["AN"] },
                new() { Id = Guid.NewGuid(), Name = "San Pedro de Atacama", RegionId = regionMap["AN"] },
                new() { Id = Guid.NewGuid(), Name = "Sierra Gorda", RegionId = regionMap["AN"] },
                new() { Id = Guid.NewGuid(), Name = "Taltal", RegionId = regionMap["AN"] },
                new() { Id = Guid.NewGuid(), Name = "Tocopilla", RegionId = regionMap["AN"] },
                // AT
                new() { Id = Guid.NewGuid(), Name = "Alto del Carmen", RegionId = regionMap["AT"] },
                new() { Id = Guid.NewGuid(), Name = "Caldera", RegionId = regionMap["AT"] },
                new() { Id = Guid.NewGuid(), Name = "Chañaral", RegionId = regionMap["AT"] },
                new() { Id = Guid.NewGuid(), Name = "Copiapó", RegionId = regionMap["AT"] },
                new() { Id = Guid.NewGuid(), Name = "Diego de Almagro", RegionId = regionMap["AT"] },
                new() { Id = Guid.NewGuid(), Name = "Freirina", RegionId = regionMap["AT"] },
                new() { Id = Guid.NewGuid(), Name = "Huasco", RegionId = regionMap["AT"] },
                new() { Id = Guid.NewGuid(), Name = "Tierra Amarilla", RegionId = regionMap["AT"] },
                new() { Id = Guid.NewGuid(), Name = "Vallenar", RegionId = regionMap["AT"] },
                // CO
                new() { Id = Guid.NewGuid(), Name = "Andacollo", RegionId = regionMap["CO"] },
                new() { Id = Guid.NewGuid(), Name = "Canela", RegionId = regionMap["CO"] },
                new() { Id = Guid.NewGuid(), Name = "Combarbalá", RegionId = regionMap["CO"] },
                new() { Id = Guid.NewGuid(), Name = "Coquimbo", RegionId = regionMap["CO"] },
                new() { Id = Guid.NewGuid(), Name = "Illapel", RegionId = regionMap["CO"] },
                new() { Id = Guid.NewGuid(), Name = "La Higuera", RegionId = regionMap["CO"] },
                new() { Id = Guid.NewGuid(), Name = "La Serena", RegionId = regionMap["CO"] },
                new() { Id = Guid.NewGuid(), Name = "Los Vilos", RegionId = regionMap["CO"] },
                new() { Id = Guid.NewGuid(), Name = "Monte Patria", RegionId = regionMap["CO"] },
                new() { Id = Guid.NewGuid(), Name = "Ovalle", RegionId = regionMap["CO"] },
                new() { Id = Guid.NewGuid(), Name = "Paiguano", RegionId = regionMap["CO"] },
                new() { Id = Guid.NewGuid(), Name = "Punitaqui", RegionId = regionMap["CO"] },
                new() { Id = Guid.NewGuid(), Name = "Río Hurtado", RegionId = regionMap["CO"] },
                new() { Id = Guid.NewGuid(), Name = "Salamanca", RegionId = regionMap["CO"] },
                new() { Id = Guid.NewGuid(), Name = "Vicuña", RegionId = regionMap["CO"] },
                // VA
                new() { Id = Guid.NewGuid(), Name = "Algarrobo", RegionId = regionMap["VA"] },
                new() { Id = Guid.NewGuid(), Name = "Cabildo", RegionId = regionMap["VA"] },
                new() { Id = Guid.NewGuid(), Name = "Calera", RegionId = regionMap["VA"] },
                new() { Id = Guid.NewGuid(), Name = "Calle Larga", RegionId = regionMap["VA"] },
                new() { Id = Guid.NewGuid(), Name = "Cartagena", RegionId = regionMap["VA"] },
                new() { Id = Guid.NewGuid(), Name = "Casablanca", RegionId = regionMap["VA"] },
                new() { Id = Guid.NewGuid(), Name = "Catemu", RegionId = regionMap["VA"] },
                new() { Id = Guid.NewGuid(), Name = "Concón", RegionId = regionMap["VA"] },
                new() { Id = Guid.NewGuid(), Name = "El Quisco", RegionId = regionMap["VA"] },
                new() { Id = Guid.NewGuid(), Name = "El Tabo", RegionId = regionMap["VA"] },
                new() { Id = Guid.NewGuid(), Name = "Hijuelas", RegionId = regionMap["VA"] },
                new() { Id = Guid.NewGuid(), Name = "Isla de Pascua", RegionId = regionMap["VA"] },
                new() { Id = Guid.NewGuid(), Name = "Juan Fernández", RegionId = regionMap["VA"] },
                new() { Id = Guid.NewGuid(), Name = "La Cruz", RegionId = regionMap["VA"] },
                new() { Id = Guid.NewGuid(), Name = "La Ligua", RegionId = regionMap["VA"] },
                new() { Id = Guid.NewGuid(), Name = "Limache", RegionId = regionMap["VA"] },
                new() { Id = Guid.NewGuid(), Name = "Llaillay", RegionId = regionMap["VA"] },
                new() { Id = Guid.NewGuid(), Name = "Los Andes", RegionId = regionMap["VA"] },
                new() { Id = Guid.NewGuid(), Name = "Nogales", RegionId = regionMap["VA"] },
                new() { Id = Guid.NewGuid(), Name = "Olmué", RegionId = regionMap["VA"] },
                new() { Id = Guid.NewGuid(), Name = "Panquehue", RegionId = regionMap["VA"] },
                new() { Id = Guid.NewGuid(), Name = "Papudo", RegionId = regionMap["VA"] },
                new() { Id = Guid.NewGuid(), Name = "Petorca", RegionId = regionMap["VA"] },
                new() { Id = Guid.NewGuid(), Name = "Puchuncaví", RegionId = regionMap["VA"] },
                new() { Id = Guid.NewGuid(), Name = "Putaendo", RegionId = regionMap["VA"] },
                new() { Id = Guid.NewGuid(), Name = "Quillota", RegionId = regionMap["VA"] },
                new() { Id = Guid.NewGuid(), Name = "Quilpué", RegionId = regionMap["VA"] },
                new() { Id = Guid.NewGuid(), Name = "Quintero", RegionId = regionMap["VA"] },
                new() { Id = Guid.NewGuid(), Name = "Rinconada", RegionId = regionMap["VA"] },
                new() { Id = Guid.NewGuid(), Name = "San Antonio", RegionId = regionMap["VA"] },
                new() { Id = Guid.NewGuid(), Name = "San Esteban", RegionId = regionMap["VA"] },
                new() { Id = Guid.NewGuid(), Name = "San Felipe", RegionId = regionMap["VA"] },
                new() { Id = Guid.NewGuid(), Name = "Santa María", RegionId = regionMap["VA"] },
                new() { Id = Guid.NewGuid(), Name = "Santo Domingo", RegionId = regionMap["VA"] },
                new() { Id = Guid.NewGuid(), Name = "Valparaíso", RegionId = regionMap["VA"] },
                new() { Id = Guid.NewGuid(), Name = "Villa Alemana", RegionId = regionMap["VA"] },
                new() { Id = Guid.NewGuid(), Name = "Viña del Mar", RegionId = regionMap["VA"] },
                new() { Id = Guid.NewGuid(), Name = "Zapallar", RegionId = regionMap["VA"] },
                // RM
                new() { Id = Guid.NewGuid(), Name = "Alhué", RegionId = regionMap["RM"] },
                new() { Id = Guid.NewGuid(), Name = "Buin", RegionId = regionMap["RM"] },
                new() { Id = Guid.NewGuid(), Name = "Calera de Tango", RegionId = regionMap["RM"] },
                new() { Id = Guid.NewGuid(), Name = "Cerrillos", RegionId = regionMap["RM"] },
                new() { Id = Guid.NewGuid(), Name = "Cerro Navia", RegionId = regionMap["RM"] },
                new() { Id = Guid.NewGuid(), Name = "Colina", RegionId = regionMap["RM"] },
                new() { Id = Guid.NewGuid(), Name = "Conchalí", RegionId = regionMap["RM"] },
                new() { Id = Guid.NewGuid(), Name = "Curacaví", RegionId = regionMap["RM"] },
                new() { Id = Guid.NewGuid(), Name = "El Bosque", RegionId = regionMap["RM"] },
                new() { Id = Guid.NewGuid(), Name = "El Monte", RegionId = regionMap["RM"] },
                new() { Id = Guid.NewGuid(), Name = "Estación Central", RegionId = regionMap["RM"] },
                new() { Id = Guid.NewGuid(), Name = "Huechuraba", RegionId = regionMap["RM"] },
                new() { Id = Guid.NewGuid(), Name = "Independencia", RegionId = regionMap["RM"] },
                new() { Id = Guid.NewGuid(), Name = "Isla de Maipo", RegionId = regionMap["RM"] },
                new() { Id = Guid.NewGuid(), Name = "La Cisterna", RegionId = regionMap["RM"] },
                new() { Id = Guid.NewGuid(), Name = "La Florida", RegionId = regionMap["RM"] },
                new() { Id = Guid.NewGuid(), Name = "La Granja", RegionId = regionMap["RM"] },
                new() { Id = Guid.NewGuid(), Name = "La Pintana", RegionId = regionMap["RM"] },
                new() { Id = Guid.NewGuid(), Name = "La Reina", RegionId = regionMap["RM"] },
                new() { Id = Guid.NewGuid(), Name = "Lampa", RegionId = regionMap["RM"] },
                new() { Id = Guid.NewGuid(), Name = "Las Condes", RegionId = regionMap["RM"] },
                new() { Id = Guid.NewGuid(), Name = "Lo Barnechea", RegionId = regionMap["RM"] },
                new() { Id = Guid.NewGuid(), Name = "Lo Espejo", RegionId = regionMap["RM"] },
                new() { Id = Guid.NewGuid(), Name = "Lo Prado", RegionId = regionMap["RM"] },
                new() { Id = Guid.NewGuid(), Name = "Macul", RegionId = regionMap["RM"] },
                new() { Id = Guid.NewGuid(), Name = "Maipú", RegionId = regionMap["RM"] },
                new() { Id = Guid.NewGuid(), Name = "María Pinto", RegionId = regionMap["RM"] },
                new() { Id = Guid.NewGuid(), Name = "Melipilla", RegionId = regionMap["RM"] },
                new() { Id = Guid.NewGuid(), Name = "Ñuñoa", RegionId = regionMap["RM"] },
                new() { Id = Guid.NewGuid(), Name = "Padre Hurtado", RegionId = regionMap["RM"] },
                new() { Id = Guid.NewGuid(), Name = "Paine", RegionId = regionMap["RM"] },
                new() { Id = Guid.NewGuid(), Name = "Pedro Aguirre Cerda", RegionId = regionMap["RM"] },
                new() { Id = Guid.NewGuid(), Name = "Peñaflor", RegionId = regionMap["RM"] },
                new() { Id = Guid.NewGuid(), Name = "Peñalolén", RegionId = regionMap["RM"] },
                new() { Id = Guid.NewGuid(), Name = "Pirque", RegionId = regionMap["RM"] },
                new() { Id = Guid.NewGuid(), Name = "Providencia", RegionId = regionMap["RM"] },
                new() { Id = Guid.NewGuid(), Name = "Pudahuel", RegionId = regionMap["RM"] },
                new() { Id = Guid.NewGuid(), Name = "Puente Alto", RegionId = regionMap["RM"] },
                new() { Id = Guid.NewGuid(), Name = "Quilicura", RegionId = regionMap["RM"] },
                new() { Id = Guid.NewGuid(), Name = "Quinta Normal", RegionId = regionMap["RM"] },
                new() { Id = Guid.NewGuid(), Name = "Recoleta", RegionId = regionMap["RM"] },
                new() { Id = Guid.NewGuid(), Name = "Renca", RegionId = regionMap["RM"] },
                new() { Id = Guid.NewGuid(), Name = "San Bernardo", RegionId = regionMap["RM"] },
                new() { Id = Guid.NewGuid(), Name = "San Joaquín", RegionId = regionMap["RM"] },
                new() { Id = Guid.NewGuid(), Name = "San José de Maipo", RegionId = regionMap["RM"] },
                new() { Id = Guid.NewGuid(), Name = "San Miguel", RegionId = regionMap["RM"] },
                new() { Id = Guid.NewGuid(), Name = "San Pedro", RegionId = regionMap["RM"] },
                new() { Id = Guid.NewGuid(), Name = "San Ramón", RegionId = regionMap["RM"] },
                new() { Id = Guid.NewGuid(), Name = "Santiago", RegionId = regionMap["RM"] },
                new() { Id = Guid.NewGuid(), Name = "Talagante", RegionId = regionMap["RM"] },
                new() { Id = Guid.NewGuid(), Name = "Tiltil", RegionId = regionMap["RM"] },
                new() { Id = Guid.NewGuid(), Name = "Vitacura", RegionId = regionMap["RM"] },
                // LI
                new() { Id = Guid.NewGuid(), Name = "Chimbarongo", RegionId = regionMap["LI"] },
                new() { Id = Guid.NewGuid(), Name = "Chépica", RegionId = regionMap["LI"] },
                new() { Id = Guid.NewGuid(), Name = "Codegua", RegionId = regionMap["LI"] },
                new() { Id = Guid.NewGuid(), Name = "Coinco", RegionId = regionMap["LI"] },
                new() { Id = Guid.NewGuid(), Name = "Coltauco", RegionId = regionMap["LI"] },
                new() { Id = Guid.NewGuid(), Name = "Doñihue", RegionId = regionMap["LI"] },
                new() { Id = Guid.NewGuid(), Name = "Graneros", RegionId = regionMap["LI"] },
                new() { Id = Guid.NewGuid(), Name = "La Estrella", RegionId = regionMap["LI"] },
                new() { Id = Guid.NewGuid(), Name = "Las Cabras", RegionId = regionMap["LI"] },
                new() { Id = Guid.NewGuid(), Name = "Litueche", RegionId = regionMap["LI"] },
                new() { Id = Guid.NewGuid(), Name = "Lolol", RegionId = regionMap["LI"] },
                new() { Id = Guid.NewGuid(), Name = "Machalí", RegionId = regionMap["LI"] },
                new() { Id = Guid.NewGuid(), Name = "Malloa", RegionId = regionMap["LI"] },
                new() { Id = Guid.NewGuid(), Name = "Marchihue", RegionId = regionMap["LI"] },
                new() { Id = Guid.NewGuid(), Name = "Nancagua", RegionId = regionMap["LI"] },
                new() { Id = Guid.NewGuid(), Name = "Navidad", RegionId = regionMap["LI"] },
                new() { Id = Guid.NewGuid(), Name = "Olivar", RegionId = regionMap["LI"] },
                new() { Id = Guid.NewGuid(), Name = "Mostazal", RegionId = regionMap["LI"] },
                new() { Id = Guid.NewGuid(), Name = "Palmilla", RegionId = regionMap["LI"] },
                new() { Id = Guid.NewGuid(), Name = "Paredones", RegionId = regionMap["LI"] },
                new() { Id = Guid.NewGuid(), Name = "Peralillo", RegionId = regionMap["LI"] },
                new() { Id = Guid.NewGuid(), Name = "Peumo", RegionId = regionMap["LI"] },
                new() { Id = Guid.NewGuid(), Name = "Pichidegua", RegionId = regionMap["LI"] },
                new() { Id = Guid.NewGuid(), Name = "Pichilemu", RegionId = regionMap["LI"] },
                new() { Id = Guid.NewGuid(), Name = "Placilla", RegionId = regionMap["LI"] },
                new() { Id = Guid.NewGuid(), Name = "Pumanque", RegionId = regionMap["LI"] },
                new() { Id = Guid.NewGuid(), Name = "Quinta de Tilcoco", RegionId = regionMap["LI"] },
                new() { Id = Guid.NewGuid(), Name = "Rancagua", RegionId = regionMap["LI"] },
                new() { Id = Guid.NewGuid(), Name = "Rengo", RegionId = regionMap["LI"] },
                new() { Id = Guid.NewGuid(), Name = "Requínoa", RegionId = regionMap["LI"] },
                new() { Id = Guid.NewGuid(), Name = "San Fernando", RegionId = regionMap["LI"] },
                new() { Id = Guid.NewGuid(), Name = "San Vicente", RegionId = regionMap["LI"] },
                new() { Id = Guid.NewGuid(), Name = "Santa Cruz", RegionId = regionMap["LI"] },
                // ML
                new() { Id = Guid.NewGuid(), Name = "Cauquenes", RegionId = regionMap["ML"] },
                new() { Id = Guid.NewGuid(), Name = "Chanco", RegionId = regionMap["ML"] },
                new() { Id = Guid.NewGuid(), Name = "Colbún", RegionId = regionMap["ML"] },
                new() { Id = Guid.NewGuid(), Name = "Constitución", RegionId = regionMap["ML"] },
                new() { Id = Guid.NewGuid(), Name = "Curepto", RegionId = regionMap["ML"] },
                new() { Id = Guid.NewGuid(), Name = "Curicó", RegionId = regionMap["ML"] },
                new() { Id = Guid.NewGuid(), Name = "Empedrado", RegionId = regionMap["ML"] },
                new() { Id = Guid.NewGuid(), Name = "Hualañé", RegionId = regionMap["ML"] },
                new() { Id = Guid.NewGuid(), Name = "Licantén", RegionId = regionMap["ML"] },
                new() { Id = Guid.NewGuid(), Name = "Linares", RegionId = regionMap["ML"] },
                new() { Id = Guid.NewGuid(), Name = "Longaví", RegionId = regionMap["ML"] },
                new() { Id = Guid.NewGuid(), Name = "Maule", RegionId = regionMap["ML"] },
                new() { Id = Guid.NewGuid(), Name = "Molina", RegionId = regionMap["ML"] },
                new() { Id = Guid.NewGuid(), Name = "Parral", RegionId = regionMap["ML"] },
                new() { Id = Guid.NewGuid(), Name = "Pelarco", RegionId = regionMap["ML"] },
                new() { Id = Guid.NewGuid(), Name = "Pelluhue", RegionId = regionMap["ML"] },
                new() { Id = Guid.NewGuid(), Name = "Pencahue", RegionId = regionMap["ML"] },
                new() { Id = Guid.NewGuid(), Name = "Rauco", RegionId = regionMap["ML"] },
                new() { Id = Guid.NewGuid(), Name = "Retiro", RegionId = regionMap["ML"] },
                new() { Id = Guid.NewGuid(), Name = "Romeral", RegionId = regionMap["ML"] },
                new() { Id = Guid.NewGuid(), Name = "Río Claro", RegionId = regionMap["ML"] },
                new() { Id = Guid.NewGuid(), Name = "Sagrada Familia", RegionId = regionMap["ML"] },
                new() { Id = Guid.NewGuid(), Name = "San Clemente", RegionId = regionMap["ML"] },
                new() { Id = Guid.NewGuid(), Name = "San Javier de Loncomilla", RegionId = regionMap["ML"] },
                new() { Id = Guid.NewGuid(), Name = "San Rafael", RegionId = regionMap["ML"] },
                new() { Id = Guid.NewGuid(), Name = "Talca", RegionId = regionMap["ML"] },
                new() { Id = Guid.NewGuid(), Name = "Teno", RegionId = regionMap["ML"] },
                new() { Id = Guid.NewGuid(), Name = "Vichuquén", RegionId = regionMap["ML"] },
                new() { Id = Guid.NewGuid(), Name = "Villa Alegre", RegionId = regionMap["ML"] },
                new() { Id = Guid.NewGuid(), Name = "Yerbas Buenas", RegionId = regionMap["ML"] },
                // NB
                new() { Id = Guid.NewGuid(), Name = "Bulnes", RegionId = regionMap["NB"] },
                new() { Id = Guid.NewGuid(), Name = "Chillán Viejo", RegionId = regionMap["NB"] },
                new() { Id = Guid.NewGuid(), Name = "Chillán", RegionId = regionMap["NB"] },
                new() { Id = Guid.NewGuid(), Name = "Cobquecura", RegionId = regionMap["NB"] },
                new() { Id = Guid.NewGuid(), Name = "Coelemu", RegionId = regionMap["NB"] },
                new() { Id = Guid.NewGuid(), Name = "Coihueco", RegionId = regionMap["NB"] },
                new() { Id = Guid.NewGuid(), Name = "El Carmen", RegionId = regionMap["NB"] },
                new() { Id = Guid.NewGuid(), Name = "Ninhue", RegionId = regionMap["NB"] },
                new() { Id = Guid.NewGuid(), Name = "Ñiquén", RegionId = regionMap["NB"] },
                new() { Id = Guid.NewGuid(), Name = "Pemuco", RegionId = regionMap["NB"] },
                new() { Id = Guid.NewGuid(), Name = "Pinto", RegionId = regionMap["NB"] },
                new() { Id = Guid.NewGuid(), Name = "Portezuelo", RegionId = regionMap["NB"] },
                new() { Id = Guid.NewGuid(), Name = "Quillón", RegionId = regionMap["NB"] },
                new() { Id = Guid.NewGuid(), Name = "Quirihue", RegionId = regionMap["NB"] },
                new() { Id = Guid.NewGuid(), Name = "Ránquil", RegionId = regionMap["NB"] },
                new() { Id = Guid.NewGuid(), Name = "San Carlos", RegionId = regionMap["NB"] },
                new() { Id = Guid.NewGuid(), Name = "San Fabián", RegionId = regionMap["NB"] },
                new() { Id = Guid.NewGuid(), Name = "San Ignacio", RegionId = regionMap["NB"] },
                new() { Id = Guid.NewGuid(), Name = "San Nicolás", RegionId = regionMap["NB"] },
                new() { Id = Guid.NewGuid(), Name = "Treguaco", RegionId = regionMap["NB"] },
                new() { Id = Guid.NewGuid(), Name = "Yungay", RegionId = regionMap["NB"] },
                // BI
                new() { Id = Guid.NewGuid(), Name = "Alto Biobío", RegionId = regionMap["BI"] },
                new() { Id = Guid.NewGuid(), Name = "Antuco", RegionId = regionMap["BI"] },
                new() { Id = Guid.NewGuid(), Name = "Arauco", RegionId = regionMap["BI"] },
                new() { Id = Guid.NewGuid(), Name = "Cabrero", RegionId = regionMap["BI"] },
                new() { Id = Guid.NewGuid(), Name = "Cañete", RegionId = regionMap["BI"] },
                new() { Id = Guid.NewGuid(), Name = "Chiguayante", RegionId = regionMap["BI"] },
                new() { Id = Guid.NewGuid(), Name = "Concepción", RegionId = regionMap["BI"] },
                new() { Id = Guid.NewGuid(), Name = "Contulmo", RegionId = regionMap["BI"] },
                new() { Id = Guid.NewGuid(), Name = "Coronel", RegionId = regionMap["BI"] },
                new() { Id = Guid.NewGuid(), Name = "Curanilahue", RegionId = regionMap["BI"] },
                new() { Id = Guid.NewGuid(), Name = "Florida", RegionId = regionMap["BI"] },
                new() { Id = Guid.NewGuid(), Name = "Hualpén", RegionId = regionMap["BI"] },
                new() { Id = Guid.NewGuid(), Name = "Hualqui", RegionId = regionMap["BI"] },
                new() { Id = Guid.NewGuid(), Name = "Laja", RegionId = regionMap["BI"] },
                new() { Id = Guid.NewGuid(), Name = "Lebu", RegionId = regionMap["BI"] },
                new() { Id = Guid.NewGuid(), Name = "Los Álamos", RegionId = regionMap["BI"] },
                new() { Id = Guid.NewGuid(), Name = "Los Ángeles", RegionId = regionMap["BI"] },
                new() { Id = Guid.NewGuid(), Name = "Lota", RegionId = regionMap["BI"] },
                new() { Id = Guid.NewGuid(), Name = "Mulchén", RegionId = regionMap["BI"] },
                new() { Id = Guid.NewGuid(), Name = "Nacimiento", RegionId = regionMap["BI"] },
                new() { Id = Guid.NewGuid(), Name = "Negrete", RegionId = regionMap["BI"] },
                new() { Id = Guid.NewGuid(), Name = "Penco", RegionId = regionMap["BI"] },
                new() { Id = Guid.NewGuid(), Name = "Quilaco", RegionId = regionMap["BI"] },
                new() { Id = Guid.NewGuid(), Name = "Quilleco", RegionId = regionMap["BI"] },
                new() { Id = Guid.NewGuid(), Name = "San Pedro de la Paz", RegionId = regionMap["BI"] },
                new() { Id = Guid.NewGuid(), Name = "San Rosendo", RegionId = regionMap["BI"] },
                new() { Id = Guid.NewGuid(), Name = "Santa Bárbara", RegionId = regionMap["BI"] },
                new() { Id = Guid.NewGuid(), Name = "Santa Juana", RegionId = regionMap["BI"] },
                new() { Id = Guid.NewGuid(), Name = "Talcahuano", RegionId = regionMap["BI"] },
                new() { Id = Guid.NewGuid(), Name = "Tirúa", RegionId = regionMap["BI"] },
                new() { Id = Guid.NewGuid(), Name = "Tomé", RegionId = regionMap["BI"] },
                new() { Id = Guid.NewGuid(), Name = "Tucapel", RegionId = regionMap["BI"] },
                new() { Id = Guid.NewGuid(), Name = "Yumbel", RegionId = regionMap["BI"] },
                // AR
                new() { Id = Guid.NewGuid(), Name = "Angol", RegionId = regionMap["AR"] },
                new() { Id = Guid.NewGuid(), Name = "Carahue", RegionId = regionMap["AR"] },
                new() { Id = Guid.NewGuid(), Name = "Cholchol", RegionId = regionMap["AR"] },
                new() { Id = Guid.NewGuid(), Name = "Collipulli", RegionId = regionMap["AR"] },
                new() { Id = Guid.NewGuid(), Name = "Cunco", RegionId = regionMap["AR"] },
                new() { Id = Guid.NewGuid(), Name = "Curacautín", RegionId = regionMap["AR"] },
                new() { Id = Guid.NewGuid(), Name = "Curarrehue", RegionId = regionMap["AR"] },
                new() { Id = Guid.NewGuid(), Name = "Ercilla", RegionId = regionMap["AR"] },
                new() { Id = Guid.NewGuid(), Name = "Freire", RegionId = regionMap["AR"] },
                new() { Id = Guid.NewGuid(), Name = "Galvarino", RegionId = regionMap["AR"] },
                new() { Id = Guid.NewGuid(), Name = "Gorbea", RegionId = regionMap["AR"] },
                new() { Id = Guid.NewGuid(), Name = "Lautaro", RegionId = regionMap["AR"] },
                new() { Id = Guid.NewGuid(), Name = "Loncoche", RegionId = regionMap["AR"] },
                new() { Id = Guid.NewGuid(), Name = "Lonquimay", RegionId = regionMap["AR"] },
                new() { Id = Guid.NewGuid(), Name = "Los Sauces", RegionId = regionMap["AR"] },
                new() { Id = Guid.NewGuid(), Name = "Lumaco", RegionId = regionMap["AR"] },
                new() { Id = Guid.NewGuid(), Name = "Melipeuco", RegionId = regionMap["AR"] },
                new() { Id = Guid.NewGuid(), Name = "Nueva Imperial", RegionId = regionMap["AR"] },
                new() { Id = Guid.NewGuid(), Name = "Padre las Casas", RegionId = regionMap["AR"] },
                new() { Id = Guid.NewGuid(), Name = "Perquenco", RegionId = regionMap["AR"] },
                new() { Id = Guid.NewGuid(), Name = "Pitrufquén", RegionId = regionMap["AR"] },
                new() { Id = Guid.NewGuid(), Name = "Pucón", RegionId = regionMap["AR"] },
                new() { Id = Guid.NewGuid(), Name = "Purén", RegionId = regionMap["AR"] },
                new() { Id = Guid.NewGuid(), Name = "Renaico", RegionId = regionMap["AR"] },
                new() { Id = Guid.NewGuid(), Name = "Saavedra", RegionId = regionMap["AR"] },
                new() { Id = Guid.NewGuid(), Name = "Temuco", RegionId = regionMap["AR"] },
                new() { Id = Guid.NewGuid(), Name = "Teodoro Schmidt", RegionId = regionMap["AR"] },
                new() { Id = Guid.NewGuid(), Name = "Toltén", RegionId = regionMap["AR"] },
                new() { Id = Guid.NewGuid(), Name = "Traiguén", RegionId = regionMap["AR"] },
                new() { Id = Guid.NewGuid(), Name = "Victoria", RegionId = regionMap["AR"] },
                new() { Id = Guid.NewGuid(), Name = "Vilcún", RegionId = regionMap["AR"] },
                new() { Id = Guid.NewGuid(), Name = "Villarrica", RegionId = regionMap["AR"] },
                // LR
                new() { Id = Guid.NewGuid(), Name = "Corral", RegionId = regionMap["LR"] },
                new() { Id = Guid.NewGuid(), Name = "Futrono", RegionId = regionMap["LR"] },
                new() { Id = Guid.NewGuid(), Name = "La Unión", RegionId = regionMap["LR"] },
                new() { Id = Guid.NewGuid(), Name = "Lago Ranco", RegionId = regionMap["LR"] },
                new() { Id = Guid.NewGuid(), Name = "Lanco", RegionId = regionMap["LR"] },
                new() { Id = Guid.NewGuid(), Name = "Los Lagos", RegionId = regionMap["LR"] },
                new() { Id = Guid.NewGuid(), Name = "Mariquina", RegionId = regionMap["LR"] },
                new() { Id = Guid.NewGuid(), Name = "Máfil", RegionId = regionMap["LR"] },
                new() { Id = Guid.NewGuid(), Name = "Paillaco", RegionId = regionMap["LR"] },
                new() { Id = Guid.NewGuid(), Name = "Panguipulli", RegionId = regionMap["LR"] },
                new() { Id = Guid.NewGuid(), Name = "Río Bueno", RegionId = regionMap["LR"] },
                new() { Id = Guid.NewGuid(), Name = "Valdivia", RegionId = regionMap["LR"] },
                // LL
                new() { Id = Guid.NewGuid(), Name = "Ancud", RegionId = regionMap["LL"] },
                new() { Id = Guid.NewGuid(), Name = "Calbuco", RegionId = regionMap["LL"] },
                new() { Id = Guid.NewGuid(), Name = "Castro", RegionId = regionMap["LL"] },
                new() { Id = Guid.NewGuid(), Name = "Chaitén", RegionId = regionMap["LL"] },
                new() { Id = Guid.NewGuid(), Name = "Chonchi", RegionId = regionMap["LL"] },
                new() { Id = Guid.NewGuid(), Name = "Cochamó", RegionId = regionMap["LL"] },
                new() { Id = Guid.NewGuid(), Name = "Curaco de Vélez", RegionId = regionMap["LL"] },
                new() { Id = Guid.NewGuid(), Name = "Dalcahue", RegionId = regionMap["LL"] },
                new() { Id = Guid.NewGuid(), Name = "Fresia", RegionId = regionMap["LL"] },
                new() { Id = Guid.NewGuid(), Name = "Frutillar", RegionId = regionMap["LL"] },
                new() { Id = Guid.NewGuid(), Name = "Futaleufú", RegionId = regionMap["LL"] },
                new() { Id = Guid.NewGuid(), Name = "Hualaihué", RegionId = regionMap["LL"] },
                new() { Id = Guid.NewGuid(), Name = "Llanquihue", RegionId = regionMap["LL"] },
                new() { Id = Guid.NewGuid(), Name = "Los Muermos", RegionId = regionMap["LL"] },
                new() { Id = Guid.NewGuid(), Name = "Maullín", RegionId = regionMap["LL"] },
                new() { Id = Guid.NewGuid(), Name = "Osorno", RegionId = regionMap["LL"] },
                new() { Id = Guid.NewGuid(), Name = "Palena", RegionId = regionMap["LL"] },
                new() { Id = Guid.NewGuid(), Name = "Puerto Montt", RegionId = regionMap["LL"] },
                new() { Id = Guid.NewGuid(), Name = "Puerto Octay", RegionId = regionMap["LL"] },
                new() { Id = Guid.NewGuid(), Name = "Puerto Varas", RegionId = regionMap["LL"] },
                new() { Id = Guid.NewGuid(), Name = "Puqueldón", RegionId = regionMap["LL"] },
                new() { Id = Guid.NewGuid(), Name = "Purranque", RegionId = regionMap["LL"] },
                new() { Id = Guid.NewGuid(), Name = "Puyehue", RegionId = regionMap["LL"] },
                new() { Id = Guid.NewGuid(), Name = "Queilén", RegionId = regionMap["LL"] },
                new() { Id = Guid.NewGuid(), Name = "Quellón", RegionId = regionMap["LL"] },
                new() { Id = Guid.NewGuid(), Name = "Quemchi", RegionId = regionMap["LL"] },
                new() { Id = Guid.NewGuid(), Name = "Quinchao", RegionId = regionMap["LL"] },
                new() { Id = Guid.NewGuid(), Name = "Río Negro", RegionId = regionMap["LL"] },
                new() { Id = Guid.NewGuid(), Name = "San Juan de la Costa", RegionId = regionMap["LL"] },
                new() { Id = Guid.NewGuid(), Name = "San Pablo", RegionId = regionMap["LL"] },
                // AI
                new() { Id = Guid.NewGuid(), Name = "Aysén", RegionId = regionMap["AI"] },
                new() { Id = Guid.NewGuid(), Name = "Chile Chico", RegionId = regionMap["AI"] },
                new() { Id = Guid.NewGuid(), Name = "Cisnes", RegionId = regionMap["AI"] },
                new() { Id = Guid.NewGuid(), Name = "Cochrane", RegionId = regionMap["AI"] },
                new() { Id = Guid.NewGuid(), Name = "Coyhaique", RegionId = regionMap["AI"] },
                new() { Id = Guid.NewGuid(), Name = "Guaitecas", RegionId = regionMap["AI"] },
                new() { Id = Guid.NewGuid(), Name = "Lago Verde", RegionId = regionMap["AI"] },
                new() { Id = Guid.NewGuid(), Name = "O'Higgins", RegionId = regionMap["AI"] },
                new() { Id = Guid.NewGuid(), Name = "Río Ibáñez", RegionId = regionMap["AI"] },
                new() { Id = Guid.NewGuid(), Name = "Tortel", RegionId = regionMap["AI"] },
                // MA
                new() { Id = Guid.NewGuid(), Name = "Antártica", RegionId = regionMap["MA"] },
                new() { Id = Guid.NewGuid(), Name = "Cabo de Hornos", RegionId = regionMap["MA"] },
                new() { Id = Guid.NewGuid(), Name = "Laguna Blanca", RegionId = regionMap["MA"] },
                new() { Id = Guid.NewGuid(), Name = "Natales", RegionId = regionMap["MA"] },
                new() { Id = Guid.NewGuid(), Name = "Porvenir", RegionId = regionMap["MA"] },
                new() { Id = Guid.NewGuid(), Name = "Primavera", RegionId = regionMap["MA"] },
                new() { Id = Guid.NewGuid(), Name = "Punta Arenas", RegionId = regionMap["MA"] },
                new() { Id = Guid.NewGuid(), Name = "Río Verde", RegionId = regionMap["MA"] },
                new() { Id = Guid.NewGuid(), Name = "San Gregorio", RegionId = regionMap["MA"] },
                new() { Id = Guid.NewGuid(), Name = "Timaukel", RegionId = regionMap["MA"] },
                new() { Id = Guid.NewGuid(), Name = "Torres del Paine", RegionId = regionMap["MA"] }
            };
            context.Comunas.AddRange(comunas);
        }

        // Anamnesis template por defecto
        var anamTemplate = new AnamnesisTemplate
        {
            Id = Guid.NewGuid(),
            Name = "Anamnesis Clínica",
            Description = "Plantilla estándar de anamnesis para evaluación clínica inicial.",
            CreatedAt = new DateTime(2025, 1, 1)
        };
        context.AnamnesisTemplates.Add(anamTemplate);

        var anamQuestionDefs = new[]
        {
            ("Motivo de Consulta", true),
            ("Enfermedad Actual", false),
            ("Antecedentes Prenatales", false),
            ("Antecedentes Perinatales", false),
            ("Antecedentes Postnatales", false),
            ("Desarrollo Psicomotor", false),
            ("Desarrollo del Lenguaje", false),
            ("Antecedentes Médicos", false),
            ("Antecedentes Familiares", false),
            ("Antecedentes Educacionales", false),
            ("Dinámica Familiar", false),
            ("Observaciones", false)
        };

        var anamQuestions = new List<AnamnesisQuestion>();
        var anamJunctions = new List<AnamnesisTemplateQuestion>();
        for (int i = 0; i < anamQuestionDefs.Length; i++)
        {
            var qId = Guid.NewGuid();
            anamQuestions.Add(new AnamnesisQuestion
            {
                Id = qId,
                Label = anamQuestionDefs[i].Item1,
                Type = "textarea"
            });
            anamJunctions.Add(new AnamnesisTemplateQuestion
            {
                Id = Guid.NewGuid(),
                TemplateId = anamTemplate.Id,
                QuestionId = qId,
                Order = i + 1,
                Required = anamQuestionDefs[i].Item2
            });
        }
        context.AnamnesisQuestions.AddRange(anamQuestions);
        context.AnamnesisTemplateQuestions.AddRange(anamJunctions);

        await context.SaveChangesAsync();

        // Seed Anamnesis Fonemika template (86 questions, 177 options)
        await context.Database.ExecuteSqlRawAsync("CREATE EXTENSION IF NOT EXISTS pgcrypto;");

        var sqlPath = Path.Combine(AppDomain.CurrentDomain.BaseDirectory, "..", "..", "..", "SeedData", "seed_fonemika.sql");
        if (!File.Exists(sqlPath))
            sqlPath = Path.Combine(AppDomain.CurrentDomain.BaseDirectory, "SeedData", "seed_fonemika.sql");
        if (File.Exists(sqlPath))
        {
            var sql = await File.ReadAllTextAsync(sqlPath);
            await context.Database.ExecuteSqlRawAsync(sql);
        }
    }
}
